"use client";

import { useEffect, useRef, useState } from "react";
import BirthDetailsForm from "./BirthDetailsForm";
import UpsellCTA from "./UpsellCTA";
import EmailSentModal from "./EmailSentModal";
import ScanningPreview from "./ScanningPreview";
import Stepper from "./Stepper";
import SectionCard from "./SectionCard";
import PathAheadCard from "./PathAheadCard";
import PalmSnapshotCard from "./PalmSnapshotCard";
import BirthChartSnapshotCard from "./BirthChartSnapshotCard";
import StickyUnlockBar from "./StickyUnlockBar";
import UnlockLanguageModal from "./UnlockLanguageModal";
import ExtrasPanel from "./ExtrasPanel";
import PalmLineQuestions from "./PalmLineQuestions";
import FullReport from "./FullReport";
import WritingReport from "./WritingReport";
import { useFullReport } from "@/lib/useFullReport";
import { UI } from "@/lib/productCopy";
import { IconUpload, IconAlert, IconCheck } from "./icons";
import { classifyHandShape, seedFromLandmarks } from "@/lib/handClassifier";
import { generateReportPdf, generateReportPdfBase64 } from "@/lib/generateReportPdf";
import { REPORT_SECTIONS } from "@/lib/reportSections";
import { buildPalmSnapshot } from "@/lib/palmSnapshot";
import { useRazorpayCheckout } from "@/lib/useRazorpayCheckout";
import { getTodaysUnlockCount } from "@/lib/socialProofCounter";
import { useLang } from "./LangProvider";

const GENERATING_MSG_INTERVAL_MS = 2800;

export default function PalmUploader() {
  const { lang, setLang, tr } = useLang();
  const [status, setStatus] = useState("idle");
  // idle -> detecting -> awaiting-details -> generating -> result
  const [errorMsg, setErrorMsg] = useState("");
  const [handShape, setHandShape] = useState(null);
  const [seed, setSeed] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [sectionsEn, setSectionsEn] = useState(null);
  const [sectionsHi, setSectionsHi] = useState(null);
  const [chart, setChart] = useState(null);
  const [reportId, setReportId] = useState(null);
  const [paid, setPaid] = useState(false);
  const [addonPurchased, setAddonPurchased] = useState(false);
  const [emailModalStatus, setEmailModalStatus] = useState(null); // null | sending | sent | failed
  const [previewUrl, setPreviewUrl] = useState(null);
  const [palmPhoto, setPalmPhoto] = useState(null); // stays in the browser, never uploaded
  const [details, setDetails] = useState(null);
  const [palmLines, setPalmLines] = useState(null); // buyer's own answers about heart/fate lines
  const [isDownloading, setIsDownloading] = useState(false);
  const [generatingMsgIndex, setGeneratingMsgIndex] = useState(0);
  const [showLangModal, setShowLangModal] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const canvasRef = useRef(null);
  // handlePaymentSuccess is bound into checkout/onPaid at render time, before
  // the user's language pick has applied via setLang (state updates aren't
  // synchronous) — so it was reading the site's pre-click lang instead of
  // what was just chosen. A ref sidesteps that: refs stay the same object
  // across renders, so even a stale closure reads the current value.
  const reportLangRef = useRef(lang);
  // Same stale-closure problem as reportLangRef: handlePaymentSuccess needs
  // to know whether the Mantra Companion bump was selected on *this*
  // checkout, and it's bound before that choice is made.
  const addonMantraRef = useRef(false);
  // Gift reading: /get-reading?credit=<purchaseId> unlocks without payment.
  const [credit, setCredit] = useState(null);
  const [creditError, setCreditError] = useState("");
  const [redeeming, setRedeeming] = useState(false);
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("credit");
    if (c && /^[0-9a-f-]{36}$/i.test(c)) setCredit(c);
  }, []);

  const steps = [tr("stepper_upload"), tr("stepper_details"), tr("stepper_reading")];
  const stepIndex = reportId ? 2 : handShape ? 1 : 0;
  const currentSections = lang === "hi" ? sectionsHi : sectionsEn;
  const snapshot = handShape && seed != null ? buildPalmSnapshot(handShape, seed, lang, palmLines) : null;

  const checkout = useRazorpayCheckout({
    reportId,
    name,
    onPaid: (items) => handlePaymentSuccess(items),
  });

  const fullReport = useFullReport(reportId, lang, paid);
  const reportForView = {
    name,
    dob: details?.dob,
    birth_time: details?.birthTime,
    birth_time_unknown: details?.birthTimeUnknown,
    birth_place: details?.birthPlace,
    hand_shape: handShape,
    seed,
    chart,
  };
  const emailedRef = useRef(false);

  // Email the PDF once the detailed report is written (or, if writing
  // fails, the classic report so the customer still gets something).
  useEffect(() => {
    if (!paid || emailedRef.current) return;
    if (fullReport.full || fullReport.error) {
      emailedRef.current = true;
      sendReportEmail(fullReport.full);
    }
  }, [paid, fullReport.full, fullReport.error]);

  // Cycle the "writing your reading" message so a 5-20s wait doesn't look
  // stuck on one static line the whole time.
  useEffect(() => {
    if (status !== "generating") return;
    setGeneratingMsgIndex(0);
    const messages = tr("generating_messages");
    const id = setInterval(() => {
      setGeneratingMsgIndex((i) => (i + 1) % messages.length);
    }, GENERATING_MSG_INTERVAL_MS);
    return () => clearInterval(id);
  }, [status, lang]);

  // Sticky unlock bar appears once the visitor has scrolled past the intro
  // (stepper + heading), so the purchase CTA is never more than a glance
  // away, however far down the section list they've read.
  useEffect(() => {
    if (status !== "result" || paid) {
      document.body.classList.remove("has-sticky-bar");
      setShowStickyBar(false);
      return;
    }
    function onScroll() {
      setShowStickyBar(window.scrollY > 380);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.body.classList.remove("has-sticky-bar");
    };
  }, [status, paid]);

  useEffect(() => {
    document.body.classList.toggle("has-sticky-bar", showStickyBar);
  }, [showStickyBar]);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setStatus("detecting");
    setErrorMsg("");
    const scanStartedAt = Date.now();
    const MIN_SCAN_MS = 1800;

    async function waitForMinimumScanTime() {
      const elapsed = Date.now() - scanStartedAt;
      if (elapsed < MIN_SCAN_MS) {
        await new Promise((resolve) => setTimeout(resolve, MIN_SCAN_MS - elapsed));
      }
    }

    try {
      const imageBitmap = await createImageBitmap(file);
      const canvas = canvasRef.current;
      canvas.width = imageBitmap.width;
      canvas.height = imageBitmap.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(imageBitmap, 0, 0);

      // Some formats (e.g. HEIC from iPhone cameras) decode fine via
      // createImageBitmap but won't render in a plain <img src="blob:...">.
      // Re-derive the preview from the canvas we just decoded onto so the
      // scanning frame always has something displayable.
      const decodedPreviewUrl = canvas.toDataURL("image/jpeg", 0.85);
      URL.revokeObjectURL(objectUrl);
      setPreviewUrl(decodedPreviewUrl);

      const { HandLandmarker, FilesetResolver } = await import(
        "@mediapipe/tasks-vision"
      );
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
      );
      const handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
        },
        runningMode: "IMAGE",
        numHands: 1,
      });

      const result = handLandmarker.detect(canvas);
      if (!result.landmarks || result.landmarks.length === 0) {
        await waitForMinimumScanTime();
        URL.revokeObjectURL(objectUrl);
        setStatus("error");
        setErrorMsg(tr("detect_error"));
        return;
      }

      const landmarks = result.landmarks[0];
      try {
        const scale = Math.min(1, 900 / Math.max(canvas.width, canvas.height));
        const small = document.createElement("canvas");
        small.width = Math.round(canvas.width * scale);
        small.height = Math.round(canvas.height * scale);
        small.getContext("2d").drawImage(canvas, 0, 0, small.width, small.height);
        setPalmPhoto({ src: small.toDataURL("image/jpeg", 0.82), landmarks: landmarks.map((p) => ({ x: p.x, y: p.y })), w: small.width, h: small.height });
      } catch {}
      setHandShape(classifyHandShape(landmarks));
      setSeed(seedFromLandmarks(landmarks));
      await waitForMinimumScanTime();
      URL.revokeObjectURL(objectUrl);
      setStatus("palm-questions");
    } catch (err) {
      console.error(err);
      await waitForMinimumScanTime();
      URL.revokeObjectURL(objectUrl);
      setStatus("error");
      setErrorMsg(tr("detect_error"));
    }
  }

  async function handleDetailsSubmit(details) {
    setStatus("generating");
    setDetails(details);
    setName(details.name);
    setEmail(details.email);
    try {
      const res = await fetch("/api/generate-reading", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          handShape,
          seed,
          language: lang,
          palmLines,
          ...details,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.sectionsEn || !data.sectionsHi || !data.reportId) {
        console.error("Reading generation returned an incomplete response:", data);
        setStatus("error");
        setErrorMsg(
          data.error ||
            (lang === "hi"
              ? "आपकी रीडिंग तैयार करने में कोई समस्या हुई। कृपया फिर से कोशिश करें।"
              : "Something went wrong generating your reading. Please try again.")
        );
        return;
      }

      setSectionsEn(data.sectionsEn);
      setSectionsHi(data.sectionsHi);
      setChart(data.chart || null);
      setReportId(data.reportId);
      setStatus("result");
    } catch (err) {
      console.error(err);
      setStatus("error");
      setErrorMsg(tr("detect_error"));
    }
  }

  // Both languages are already on the client after generation, so the PDF
  // needs no extra network round-trip — just pick whichever language's
  // sections match the currently displayed report.
  async function handleDownloadPdf() {
    setIsDownloading(true);
    if (fullReport.full) {
      const { generateFullReportPdf } = await import("@/lib/fullReportPdf");
      await generateFullReportPdf({ report: reportForView, full: fullReport.full, lang, palmPhoto });
      setIsDownloading(false);
      return;
    }
    await generateReportPdf({
      brand: "Palmara",
      tagline: "Vedic Palm Readings",
      name,
      sections: currentSections,
      snapshot,
      chart,
      lang,
    });
    setIsDownloading(false);
  }

  async function handlePaymentSuccess(items) {
    if (Array.isArray(items) && items.includes("mantra")) addonMantraRef.current = true;
    setPaid(true);
    setAddonPurchased(addonMantraRef.current);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function sendReportEmail(full) {
    setEmailModalStatus("sending");
    const emailLang = reportLangRef.current;
    let pdfBase64 = "";
    try {
      if (full) {
        const { generateFullReportPdfBase64 } = await import("@/lib/fullReportPdf");
        pdfBase64 = await generateFullReportPdfBase64({ report: reportForView, full, lang: emailLang, palmPhoto });
      } else {
        const emailSections = emailLang === "hi" ? sectionsHi : sectionsEn;
        const emailSnapshot = handShape && seed != null ? buildPalmSnapshot(handShape, seed, emailLang, palmLines) : null;
        pdfBase64 = await generateReportPdfBase64({
          brand: "Palmara",
          tagline: "Vedic Palm Readings",
          name,
          sections: emailSections,
          snapshot: emailSnapshot,
          chart,
          lang: emailLang,
        });
      }
    } catch (err) {
      console.error("PDF build failed:", err);
    }

    try {
      const res = await fetch("/api/send-report-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: email,
          name,
          lang: emailLang,
          reportId,
          pdfBase64,
          addonMantra: addonMantraRef.current,
        }),
      });
      const result = await res.json();
      setEmailModalStatus(result.sent ? "sent" : "failed");
    } catch (err) {
      console.error(err);
      setEmailModalStatus("failed");
    }
  }

  function openUnlockFlow() {
    setShowLangModal(true);
  }

  async function chooseReportLanguage(chosenLang, items, addonMantra) {
    reportLangRef.current = chosenLang;
    addonMantraRef.current = addonMantra;
    setLang(chosenLang);
    if (credit) {
      setRedeeming(true);
      setCreditError("");
      try {
        const res = await fetch("/api/products/redeem", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ purchaseId: credit, reportId }),
        });
        const data = await res.json();
        if (data.ok) handlePaymentSuccess(["reading"]);
        else {
          setCreditError(data.error || "This gift link could not be used.");
          setCredit(null); // fall back to normal paid unlock
        }
      } catch {
        setCreditError("This gift link could not be used.");
      }
      setRedeeming(false);
      return;
    }
    checkout.buy({ items });
  }

  const generatingMessages = tr("generating_messages");

  return (
    <div>
      <canvas ref={canvasRef} style={{ display: "none" }} />

      <Stepper steps={steps} current={stepIndex} />

      {credit && !paid && <p className="credit-banner">{UI[lang === "hi" ? "hi" : "en"].credit_banner}</p>}
      {creditError && <p className="credit-banner">{creditError}</p>}

      {status === "idle" && (
        <div className="dropzone fade-in">
          <IconUpload className="dropzone-icon" aria-hidden="true" />
          <p className="dropzone-label">{tr("upload_box_label")}</p>
          <p className="dropzone-hint">{tr("upload_hint")}</p>
          <span className="btn btn-secondary dropzone-btn" aria-hidden="true">
            {tr("upload_browse_btn")}
          </span>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFile}
            aria-label={tr("upload_box_label")}
          />
        </div>
      )}

      {status === "detecting" && (
        <div className="fade-in" aria-live="polite">
          <ScanningPreview imageUrl={previewUrl} />
          <div className="loading-row loading-row--center">
            <span className="spinner" />
            <span>{tr("detecting")}</span>
          </div>
        </div>
      )}

      {status === "palm-questions" && (
        <PalmLineQuestions
          lang={lang}
          onDone={(answers) => {
            setPalmLines(answers);
            setStatus("awaiting-details");
          }}
        />
      )}

      {status === "awaiting-details" && (
        <div className="fade-up card">
          <BirthDetailsForm onSubmit={handleDetailsSubmit} />
        </div>
      )}

      {status === "generating" && (
        <div className="loading-row loading-row--center fade-in" aria-live="polite">
          <span className="spinner" />
          <span>{generatingMessages[generatingMsgIndex]}</span>
        </div>
      )}

      {status === "error" && (
        <div className="state-panel fade-in" role="alert">
          <IconAlert />
          <div>
            <p className="error-text" style={{ margin: 0 }}>{errorMsg}</p>
            <button className="btn btn-primary" style={{ marginTop: "var(--space-4)" }} onClick={() => setStatus(handShape ? "awaiting-details" : "idle")}>
              {lang === "hi" ? "फिर से कोशिश करें" : "Try again"}
            </button>
          </div>
        </div>
      )}

      {status === "result" && currentSections && (
        <div className="fade-up">
          {!(paid && fullReport.full) && <h3>{tr("teaser_heading")}</h3>}

          {paid && (
            <div className="unlocked-banner">
              <span className="check-pop">
                <IconCheck size={16} />
              </span>
              {lang === "hi" ? "अनलॉक हो गया" : "Unlocked"}
            </div>
          )}

          {paid && addonPurchased && (
            <div className="unlocked-banner unlocked-banner--addon">
              <span className="check-pop">
                <IconCheck size={16} />
              </span>
              {tr("addon_included_banner")}
            </div>
          )}

          {paid && fullReport.full && (
            <FullReport
              report={reportForView}
              full={fullReport.full}
              lang={lang}
              palmPhoto={palmPhoto}
              onDownloadPdf={handleDownloadPdf}
              downloading={isDownloading}
            />
          )}
          {paid && !fullReport.full && (fullReport.loading || !fullReport.error) && <WritingReport lang={lang} />}
          {paid && fullReport.error && !fullReport.full && <WritingReport lang={lang} error onRetry={fullReport.retry} />}

          {!(paid && (fullReport.full || fullReport.loading || !fullReport.error)) && chart && (
            <BirthChartSnapshotCard
              chart={chart}
              lang={lang}
              title={tr("birth_chart_title")}
              approxNote={tr("birth_chart_approx_note")}
              ascendantLabel={tr("birth_chart_ascendant_label")}
              moonLabel={tr("birth_chart_moon_label")}
              nakshatraLabel={tr("birth_chart_nakshatra_label")}
              sunLabel={tr("birth_chart_sun_label")}
            />
          )}

          {!(paid && (fullReport.full || fullReport.loading || !fullReport.error)) && snapshot && (
            <PalmSnapshotCard
              title={tr("palm_snapshot_title")}
              items={[
                { label: `${tr("palm_snapshot_hand_label")} — ${snapshot.handShape.label}`, text: snapshot.handShape.text },
                { label: tr("palm_snapshot_heart_label"), text: snapshot.heartLine.text },
                { label: tr("palm_snapshot_fate_label"), text: snapshot.fateLine.text },
              ]}
            />
          )}

          {!(paid && (fullReport.full || fullReport.loading || !fullReport.error)) && (
          <div className="section-list">
            {REPORT_SECTIONS.map((s) => {
              const data = currentSections[s.id];
              if (s.kind === "timeline") {
                return (
                  <PathAheadCard
                    key={s.id}
                    title={s.title[lang]}
                    hook={data.hook}
                    years={data.years}
                    locked={!paid}
                    unlockLabel={tr("section_locked_cta")}
                    onUnlockClick={openUnlockFlow}
                  />
                );
              }
              return (
                <SectionCard
                  key={s.id}
                  title={s.title[lang]}
                  hook={data.hook}
                  preview={data.preview}
                  teaser={data.teaser}
                  deepDive={data.deepDive}
                  locked={!paid}
                  unlockLabel={tr("section_locked_cta")}
                  onUnlockClick={openUnlockFlow}
                />
              );
            })}
          </div>
          )}

          {!paid && (
            <div className="unlock-panel unlock-panel--sections fade-up stagger-1">
              <p className="unlock-urgency">
                {tr("unlock_urgency").replace("{count}", getTodaysUnlockCount())}
              </p>
              <div className="price-display">
                <span className="price-was">{tr("unlock_price_was")}</span>
                <span className="price-now">{tr("unlock_price_now")}</span>
              </div>
              <ul className="unlock-checklist">
                {tr("unlock_checklist").map((item) => (
                  <li key={item}>
                    <IconCheck size={14} />
                    {item}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={openUnlockFlow}
                disabled={checkout.loading}
              >
                {checkout.loading && <span className="spinner spinner--on-dark" />}
                {tr("unlock_button")}
              </button>
              <p className="unlock-note">{tr("unlock_note")}</p>
            </div>
          )}

          {paid && (
            <>
              {!fullReport.full && (
                <div className="result-actions">
                  <button className="btn btn-secondary" onClick={handleDownloadPdf} disabled={isDownloading}>
                    {isDownloading ? tr("preparing_pdf") : tr("download_pdf_again")}
                  </button>
                </div>
              )}
              <ExtrasPanel reportId={reportId} lang={lang} />
              <div className="card upsell-card fade-up stagger-2">
                <UpsellCTA reportId={reportId} />
              </div>
            </>
          )}
        </div>
      )}

      <StickyUnlockBar
        show={showStickyBar}
        priceWas={tr("unlock_price_was")}
        priceNow={tr("unlock_price_now")}
        label={tr("unlock_button")}
        onUnlock={openUnlockFlow}
      />

      <UnlockLanguageModal
        open={showLangModal}
        creditMode={!!credit}
        loading={checkout.loading || redeeming}
        onContinue={({ lang: chosenLang, items, addonMantra }) => {
          setShowLangModal(false);
          chooseReportLanguage(chosenLang, items, addonMantra);
        }}
        onClose={() => setShowLangModal(false)}
      />

      {emailModalStatus && (
        <EmailSentModal
          status={emailModalStatus}
          email={email}
          onDownload={handleDownloadPdf}
          onClose={() => setEmailModalStatus(null)}
        />
      )}
    </div>
  );
}
