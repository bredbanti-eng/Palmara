"use client";

import { useState } from "react";
import Link from "next/link";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import CreatorMotion from "../components/CreatorMotion";
import BirthChartSnapshotCard from "../components/BirthChartSnapshotCard";
import PalmSnapshotCard from "../components/PalmSnapshotCard";
import SectionCard from "../components/SectionCard";
import PathAheadCard from "../components/PathAheadCard";
import { useLang } from "../components/LangProvider";
import { REPORT_SECTIONS } from "@/lib/reportSections";
import { buildPalmSnapshot } from "@/lib/palmSnapshot";
import { getLuckyCard } from "@/lib/lucky";
import { PRODUCTS } from "@/lib/products";
import { PRODUCT_COPY, UI } from "@/lib/productCopy";
import { SAMPLE } from "@/lib/sampleReport";

const EXTRAS = ["love", "money", "career", "forecast_2027", "milan", "question", "lucky", "kundli_print", "mantra"];

const TEXT = {
  en: {
    title: "Sample report",
    note: "This is a sample.",
    intro: "Ananya isn't a real customer. We wrote this to show you what a full Palmara reading looks like. Yours will be written from your own palm and birth details.",
    birth: "Ananya · Born 14 August 1996, 7:20 AM, Jaipur",
    pdf: "Download the sample PDF",
    pdfBusy: "Preparing your PDF…",
    pdfError: "The PDF didn't download. Please try again.",
    closing: "Bringing It All Together",
    closingNote: "In your own report, this last part comes in the PDF.",
    extras: "Optional extras",
    extrasSub: "Sold separately. Add only what you want.",
    luckyTitle: "Ananya's Lucky Card",
    honest: "Palm reading and astrology are traditions for reflection, not scientifically proven predictions.",
    cta: "Get My Reading",
  },
  hi: {
    title: "सैंपल रिपोर्ट",
    note: "यह एक सैंपल है।",
    intro: "अनन्या कोई असली ग्राहक नहीं हैं। हमने इसे यह दिखाने के लिए लिखा है कि Palmara की पूरी रीडिंग कैसी होती है। आपकी रीडिंग आपकी अपनी हथेली और जन्म विवरण से लिखी जाएगी।",
    birth: "अनन्या · जन्म 14 अगस्त 1996, सुबह 7:20, जयपुर",
    pdf: "सैंपल PDF डाउनलोड करें",
    pdfBusy: "आपकी PDF तैयार हो रही है…",
    pdfError: "PDF डाउनलोड नहीं हुई। कृपया फिर कोशिश करें।",
    closing: "सब बातों का सार",
    closingNote: "आपकी अपनी रिपोर्ट में यह आखिरी हिस्सा PDF में आता है।",
    extras: "अतिरिक्त चीज़ें, अगर आप चाहें",
    extrasSub: "ये अलग से मिलती हैं। सिर्फ़ वही जोड़ें जो आपको चाहिए।",
    luckyTitle: "अनन्या का लकी कार्ड",
    honest: "हस्तरेखा और ज्योतिष आत्म-चिंतन की परंपराएँ हैं, वैज्ञानिक रूप से सिद्ध भविष्यवाणी नहीं।",
    cta: "मेरी रीडिंग पाएँ",
  },
};

export default function SampleReport() {
  const { lang: site, tr } = useLang();
  const lang = site === "hi" ? "hi" : "en";
  const t = TEXT[lang];
  const u = UI[lang];
  const sections = SAMPLE.sections[lang];
  const palm = buildPalmSnapshot(SAMPLE.handShape, SAMPLE.seed, lang);
  const lucky = getLuckyCard(SAMPLE.chart);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function download() {
    setBusy(true);
    setFailed(false);
    try {
      const { generateReportPdf } = await import("@/lib/generateReportPdf");
      await generateReportPdf({
        brand: "Palmara",
        tagline: "Vedic Palm Readings",
        name: lang === "hi" ? "अनन्या (सैंपल)" : "Ananya (Sample)",
        sections,
        snapshot: palm,
        chart: SAMPLE.chart,
        lang,
      });
    } catch (err) {
      console.error("Sample PDF failed:", err);
      setFailed(true);
    }
    setBusy(false);
  }

  return (
    <div className="theme-dark">
      <SiteHeader />
      <CreatorMotion />
      <main className="wrap wrap-narrow sample-report">
        <h1>{t.title}</h1>
        <p className="sample-note"><strong>{t.note}</strong> {t.intro}</p>
        <p className="sample-birth">{t.birth}</p>
        <button type="button" className="btn btn-secondary" onClick={download} disabled={busy}>{busy ? t.pdfBusy : t.pdf}</button>
        {failed && <p role="alert">{t.pdfError}</p>}

        <div className="section-list">
          <BirthChartSnapshotCard
            chart={SAMPLE.chart}
            lang={lang}
            title={tr("birth_chart_title")}
            approxNote={tr("birth_chart_approx_note")}
            ascendantLabel={tr("birth_chart_ascendant_label")}
            moonLabel={tr("birth_chart_moon_label")}
            nakshatraLabel={tr("birth_chart_nakshatra_label")}
            sunLabel={tr("birth_chart_sun_label")}
          />
          <PalmSnapshotCard
            title={tr("palm_snapshot_title")}
            items={[
              { label: `${tr("palm_snapshot_hand_label")} — ${palm.handShape.label}`, text: palm.handShape.text },
              { label: tr("palm_snapshot_heart_label"), text: palm.heartLine.text },
              { label: tr("palm_snapshot_fate_label"), text: palm.fateLine.text },
            ]}
          />
          {REPORT_SECTIONS.map((s) => {
            const d = sections[s.id];
            return s.kind === "timeline"
              ? <PathAheadCard key={s.id} title={s.title[lang]} hook={d.hook} years={d.years.map((y) => ({ ...y, insight: `${y.year}: ${y.insight}` }))} />
              : <SectionCard key={s.id} title={s.title[lang]} hook={d.hook} preview={d.preview} deepDive={d.deepDive} />;
          })}
          <SectionCard title={t.closing} preview={sections.closingSynthesis} deepDive={t.closingNote} />
        </div>

        <div className="extras">
          <section className="extras-block">
            <h2 className="extras-title">{t.extras}</h2>
            <p className="extras-sub">{t.extrasSub}</p>
            {EXTRAS.map((id) => (
              <div key={id} className="extra-item">
                <div className="extra-head">
                  <div>
                    <div className="extra-name">{PRODUCT_COPY[id][lang].name}</div>
                    <div className="extra-line">{PRODUCT_COPY[id][lang].line}</div>
                  </div>
                  <span className="upsell-price">₹{PRODUCTS[id].price}</span>
                </div>
                {id === "lucky" && (
                  <div className="lucky-mini">
                    <strong className="sample-lucky">{t.luckyTitle}</strong>
                    <span className="lucky-swatch" style={{ background: lucky.hex }}>{lucky.number}</span>
                    <dl>
                      <dt>{u.lucky_colour}</dt><dd>{lucky.colour[lang]}</dd>
                      <dt>{u.lucky_day}</dt><dd>{lucky.day[lang]}</dd>
                      <dt>{u.lucky_gem}</dt><dd>{lucky.gem[lang]}</dd>
                      <dt>{u.lucky_direction}</dt><dd>{lucky.direction[lang]}</dd>
                    </dl>
                    <p className="extra-note">{u.lucky_note}</p>
                  </div>
                )}
              </div>
            ))}
          </section>
        </div>

        <p className="sample-note">{t.honest}</p>
        <Link href="/get-reading" className="lx-btn">{t.cta}</Link>
      </main>
      <SiteFooter creators />
    </div>
  );
}
