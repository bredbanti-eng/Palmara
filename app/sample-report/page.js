"use client";

import { useState } from "react";
import Link from "next/link";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import CreatorMotion from "../components/CreatorMotion";
import { useLang } from "../components/LangProvider";
import { getLuckyCard } from "@/lib/lucky";
import { PRODUCTS, STANDALONE } from "@/lib/products";
import { PRODUCT_COPY, UI } from "@/lib/productCopy";
import { SAMPLE_FULL } from "@/lib/sampleFullReport";
import FullReport from "../components/FullReport";

const EXTRAS = ["love", "money", "career", "forecast_2027", "milan", "monthly_year", "qpack3", "question", "lucky", "kundli_print", "mantra"];

const TEXT = {
  en: {
    title: "Sample report",
    note: "This is a sample.",
    intro: "Aarav isn't a real customer. We wrote this to show you exactly what a full Palmara reading looks like after you unlock it. Yours will be written from your own palm and birth details.",
    birth: "Aarav · Born 14 August 1996, 6:40 AM, Pune",
    pdf: "Download the sample PDF",
    pdfBusy: "Preparing your PDF…",
    pdfError: "The PDF didn't download. Please try again.",
    closing: "Bringing It All Together",
    closingNote: "In your own report, this last part comes in the PDF.",
    extras: "Optional extras",
    extrasSub: "Sold separately. Add only what you want.",
    luckyTitle: "Aarav's Lucky Card",
    honest: "Palm reading and astrology are traditions for reflection, not scientifically proven predictions.",
    cta: "Get My Reading",
  },
  hi: {
    title: "सैंपल रिपोर्ट",
    note: "यह एक सैंपल है।",
    intro: "आरव कोई असली ग्राहक नहीं हैं। हमने इसे यह दिखाने के लिए लिखा है कि अनलॉक करने के बाद Palmara की पूरी रीडिंग ठीक कैसी दिखती है। आपकी रीडिंग आपकी अपनी हथेली और जन्म विवरण से लिखी जाएगी।",
    birth: "आरव · जन्म 14 अगस्त 1996, सुबह 6:40, पुणे",
    pdf: "सैंपल PDF डाउनलोड करें",
    pdfBusy: "आपकी PDF तैयार हो रही है…",
    pdfError: "PDF डाउनलोड नहीं हुई। कृपया फिर कोशिश करें।",
    closing: "सब बातों का सार",
    closingNote: "आपकी अपनी रिपोर्ट में यह आखिरी हिस्सा PDF में आता है।",
    extras: "अतिरिक्त चीज़ें, अगर आप चाहें",
    extrasSub: "ये अलग से मिलती हैं। सिर्फ़ वही जोड़ें जो आपको चाहिए।",
    luckyTitle: "आरव का लकी कार्ड",
    honest: "हस्तरेखा और ज्योतिष आत्म-चिंतन की परंपराएँ हैं, वैज्ञानिक रूप से सिद्ध भविष्यवाणी नहीं।",
    cta: "मेरी रीडिंग पाएँ",
  },
};

export default function SampleReport() {
  const { lang: site, tr } = useLang();
  const lang = site === "hi" ? "hi" : "en";
  const t = TEXT[lang];
  const u = UI[lang];
  const lucky = getLuckyCard(SAMPLE_FULL.report.chart);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function download() {
    setBusy(true);
    setFailed(false);
    try {
      const { generateFullReportPdf } = await import("@/lib/fullReportPdf");
      await generateFullReportPdf({ report: SAMPLE_FULL.report, full: SAMPLE_FULL.full[lang], lang });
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

        <FullReport report={SAMPLE_FULL.report} full={SAMPLE_FULL.full[lang]} lang={lang} onDownloadPdf={download} downloading={busy} />

        <div className="extras">
          <section className="extras-block">
            <h2 className="extras-title">{t.extras}</h2>
            <p className="extras-sub">{t.extrasSub}</p>
            {EXTRAS.map((id) => (
              <div key={id} className="extra-item">
                <Link href={STANDALONE.includes(id) ? `/buy/${id}` : "/get-reading"} className="sample-extra-link">
                  <div className="extra-head">
                    <div>
                      <div className="extra-name">{PRODUCT_COPY[id][lang].name}</div>
                      <div className="extra-line">{PRODUCT_COPY[id][lang].line}</div>
                    </div>
                    <span className="upsell-price">₹{PRODUCTS[id].price}</span>
                  </div>
                </Link>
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
