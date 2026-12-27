"use client";

import { useEffect, useState } from "react";
import SiteHeader from "../../components/SiteHeader";
import ExtrasPanel from "@/app/components/ExtrasPanel";
import { useLang } from "../../components/LangProvider";
import { IconAlert } from "../../components/icons";
import SectionCard from "../../components/SectionCard";
import PathAheadCard from "../../components/PathAheadCard";
import PalmSnapshotCard from "../../components/PalmSnapshotCard";
import BirthChartSnapshotCard from "../../components/BirthChartSnapshotCard";
import { REPORT_SECTIONS } from "@/lib/reportSections";
import { generateReportPdf } from "@/lib/generateReportPdf";
import { buildPalmSnapshot } from "@/lib/palmSnapshot";
import FullReport from "@/app/components/FullReport";
import WritingReport from "@/app/components/WritingReport";
import { useFullReport } from "@/lib/useFullReport";

export default function ReportPage({ params }) {
  const { lang, tr } = useLang();
  const [report, setReport] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    fetch(`/api/report/${params.id}`)
      .then((res) => {
        if (!res.ok) throw new Error("not found");
        return res.json();
      })
      .then((data) => {
        setReport(data);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, [params.id]);

  const [downloading, setDownloading] = useState(false);
  const canFull = status === "ready" && !!report?.paid && !!report?.sections_en;
  const fullReport = useFullReport(params.id, lang, canFull);

  async function downloadFull() {
    setDownloading(true);
    const { generateFullReportPdf } = await import("@/lib/fullReportPdf");
    await generateFullReportPdf({ report, full: fullReport.full, lang });
    setDownloading(false);
  }

  async function handleDownload() {
    setDownloading(true);

    // New rows already have structured sections in both languages — no need
    // for the translate-report round-trip at all in that case. Download in
    // whichever language the page is currently showing.
    if (report.sections_en) {
      const sections = lang === "hi" ? report.sections_hi : report.sections_en;
      const snapshot =
        report.hand_shape && report.seed != null ? buildPalmSnapshot(report.hand_shape, report.seed, lang, report.palm_lines) : null;
      await generateReportPdf({
        brand: "Palmara",
        tagline: "Vedic Palm Readings",
        name: report.name,
        sections,
        snapshot,
        chart: report.chart,
        lang,
      });
      setDownloading(false);
      return;
    }

    // Legacy fallback for the one pre-structured-sections report row.
    let englishText = report.full_text;
    if (report.language === "hi") {
      const res = await fetch("/api/translate-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId: params.id }),
      });
      const data = await res.json();
      englishText = data.englishText || report.full_text;
    }
    await generateReportPdf({
      brand: "Palmara",
      tagline: "Vedic Palm Readings",
      name: report.name,
      reportText: englishText,
      lang: "en",
    });
    setDownloading(false);
  }

  return (
    <div className="theme-dark" style={{ minHeight: "100vh" }}>
      <SiteHeader />
      <main className="wrap wrap-narrow" style={{ paddingTop: "var(--space-8)", paddingBottom: "var(--space-12)" }}>
        {status === "loading" && (
          <div className="loading-row" aria-live="polite">
            <span className="spinner" />
            <span>{lang === "hi" ? "आपकी रिपोर्ट लोड हो रही है…" : "Loading your report…"}</span>
          </div>
        )}
        {status === "error" && (
          <div className="state-panel" role="alert">
            <IconAlert />
            <p className="error-text" style={{ margin: 0 }}>Report not found.</p>
          </div>
        )}
        {status === "ready" && report.kind === "chart" && (
          <div className="fr">
            <header className="fr-cover" style={{ padding: "40px 18px" }}>
              <div className="fr-cover-in">
                <div className="fr-brand">Palmara</div>
                <h1 style={{ fontSize: "clamp(30px,7vw,44px)" }}>{report.name}</h1>
                <div className="fr-born">
                  {lang === "hi" ? "जन्म" : "Born"} {report.dob}
                  {report.birth_time && !report.birth_time_unknown ? ` · ${report.birth_time}` : ""} · {report.birth_place}
                </div>
              </div>
            </header>
            <ExtrasPanel reportId={params.id} lang={lang} autoOpen />
            <div className="fr-card" style={{ textAlign: "center" }}>
              <p className="fr-center" style={{ marginBottom: 12 }}>
                {lang === "hi"
                  ? "अपनी हथेली और कुंडली की पूरी रीडिंग भी चाहिए? सिर्फ़ ₹99 में।"
                  : "Want your full palm + birth chart reading too? Just ₹99."}
              </p>
              <a className="lx-btn" href="/get-reading">{lang === "hi" ? "मेरी रीडिंग पाएँ" : "Get My Reading"}</a>
            </div>
          </div>
        )}
        {canFull && fullReport.full && (
          <div>
            <FullReport report={report} full={fullReport.full} lang={lang} onDownloadPdf={downloadFull} downloading={downloading} />
            <ExtrasPanel reportId={params.id} lang={lang} />
          </div>
        )}
        {canFull && !fullReport.full && !fullReport.error && <WritingReport lang={lang} />}
        {canFull && fullReport.error && !fullReport.full && <WritingReport lang={lang} error onRetry={fullReport.retry} />}
        {status === "ready" && report.kind !== "chart" && !(canFull && (fullReport.full || !fullReport.error)) && (
          <div className="fade-up">
            <h1>{report.name}</h1>
            {(() => {
              const sections = lang === "hi" ? report.sections_hi : report.sections_en;
              if (sections) {
                const snapshot =
                  report.hand_shape && report.seed != null
                    ? buildPalmSnapshot(report.hand_shape, report.seed, lang, report.palm_lines)
                    : null;
                return (
                  <>
                    {report.chart && (
                      <BirthChartSnapshotCard
                        chart={report.chart}
                        lang={lang}
                        title={tr("birth_chart_title")}
                        approxNote={tr("birth_chart_approx_note")}
                        ascendantLabel={tr("birth_chart_ascendant_label")}
                        moonLabel={tr("birth_chart_moon_label")}
                        nakshatraLabel={tr("birth_chart_nakshatra_label")}
                        sunLabel={tr("birth_chart_sun_label")}
                      />
                    )}
                    {snapshot && (
                      <PalmSnapshotCard
                        title={tr("palm_snapshot_title")}
                        items={[
                          {
                            label: `${tr("palm_snapshot_hand_label")} — ${snapshot.handShape.label}`,
                            text: snapshot.handShape.text,
                          },
                          { label: tr("palm_snapshot_heart_label"), text: snapshot.heartLine.text },
                          { label: tr("palm_snapshot_fate_label"), text: snapshot.fateLine.text },
                        ]}
                      />
                    )}
                    <div className="section-list">
                      {REPORT_SECTIONS.map((s) => {
                        const data = sections[s.id];
                        if (s.kind === "timeline") {
                          return (
                            <PathAheadCard
                              key={s.id}
                              title={s.title[lang]}
                              hook={data.hook}
                              years={data.years}
                              locked={!report.paid}
                              unlockLabel={tr("section_locked_cta")}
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
                            locked={!report.paid}
                            unlockLabel={tr("section_locked_cta")}
                          />
                        );
                      })}
                    </div>
                    {report.paid && (
                      <>
                        <div className="result-actions">
                          <button className="btn btn-secondary" onClick={handleDownload} disabled={downloading}>
                            {downloading ? tr("preparing_pdf") : tr("download_pdf_again")}
                          </button>
                        </div>
                        <ExtrasPanel reportId={params.id} lang={lang} />
                      </>
                    )}
                  </>
                );
              }
              // Legacy rows predating structured sections.
              return report.paid ? (
                <>
                  <div className="report-card">{report.full_text}</div>
                  <div className="result-actions">
                    <button className="btn btn-secondary" onClick={handleDownload} disabled={downloading}>
                      {downloading ? tr("preparing_pdf") : tr("download_pdf_again")}
                    </button>
                  </div>
                  <ExtrasPanel reportId={params.id} lang={lang} />
                </>
              ) : (
                <div className="report-card report-card--teaser">{report.teaser_text}</div>
              );
            })()}
          </div>
        )}
      </main>
    </div>
  );
}
