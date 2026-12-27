"use client";

import Link from "next/link";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import { useLang } from "./LangProvider";
import { KundliSvg, MomentumGraph } from "./FullReport";
import { LANDINGS, COMMON_FAQ } from "@/lib/productLanding";
import { PRODUCTS } from "@/lib/products";
import { PRODUCT_COPY } from "@/lib/productCopy";
import { SAMPLE_FULL } from "@/lib/sampleFullReport";
import { PLANET_ORDER } from "@/lib/reportFacts";

const UI = {
  en: {
    nopalm: "No palm photo needed",
    once: "one-time payment",
    gets: "What you get",
    preview: "A peek inside",
    sample: "Sample for a made-up person (Aarav). Yours is written from your own details.",
    how: "How it works",
    faq: "Questions",
    more: "You may also like",
    seeSample: "See the full sample report",
    singles: "Or just one:",
    each: "each",
    guna: "Guna Milan score",
    q: "“Will I do better in a job or in my own business?”",
    month: "January 2027",
    qs: ["“Should I take the job offer in Pune?”", "“Is this a good year to get married?”", "“When should I start investing?”"],
    honest: "Vedic astrology is a tradition for reflection, not a guaranteed prediction.",
  },
  hi: {
    nopalm: "हथेली की फ़ोटो की ज़रूरत नहीं",
    once: "एक बार भुगतान",
    gets: "आपको क्या मिलेगा",
    preview: "अंदर की एक झलक",
    sample: "एक काल्पनिक व्यक्ति (आरव) का सैंपल। आपकी रीडिंग आपकी अपनी जानकारी से लिखी जाएगी।",
    how: "यह कैसे काम करता है",
    faq: "सवाल-जवाब",
    more: "आपको ये भी पसंद आ सकते हैं",
    seeSample: "पूरी सैंपल रिपोर्ट देखें",
    singles: "या सिर्फ़ एक:",
    each: "हर एक",
    guna: "गुण मिलान स्कोर",
    q: "“मेरे लिए नौकरी अच्छी रहेगी या अपना बिज़नेस?”",
    month: "जनवरी 2027",
    qs: ["“क्या मुझे पुणे वाली नौकरी ले लेनी चाहिए?”", "“क्या इस साल शादी करना ठीक रहेगा?”", "“मुझे निवेश कब शुरू करना चाहिए?”"],
    honest: "वैदिक ज्योतिष विचार की परंपरा है, पक्की भविष्यवाणी नहीं।",
  },
};

const GUNA_SAMPLE = [
  ["Varna", "वर्ण", 1, 1],
  ["Vashya", "वश्य", 2, 2],
  ["Tara", "तारा", 3, 3],
  ["Yoni", "योनि", 2, 4],
  ["Graha Maitri", "ग्रह मैत्री", 4, 5],
  ["Gana", "गण", 6, 6],
  ["Bhakoot", "भकूट", 7, 7],
  ["Nadi", "नाड़ी", 0, 8],
];

function Preview({ kind, lang, u }) {
  const full = SAMPLE_FULL.full[lang];
  const chart = SAMPLE_FULL.report.chart;
  const area = (id) => full.areas.find((a) => a.id === id);
  if (kind === "palm") {
    const byHouse = {};
    PLANET_ORDER.forEach((k) => {
      const p = chart.planets[k];
      if (p?.house) (byHouse[p.house] = byHouse[p.house] || []).push(k);
    });
    return (
      <>
        <KundliSvg baseSign={chart.houseBaseSignIndex} planetsByHouse={byHouse} lang={lang} max={300} />
        <div className="fr-quote">“{full.oneLine}”</div>
        <div className="fr-tip">
          <strong>{lang === "hi" ? "इस हफ़्ते करें" : "Try this week"}</strong>
          <p>{area("nature").tips[0]}</p>
        </div>
      </>
    );
  }
  if (kind === "milan") {
    const total = GUNA_SAMPLE.reduce((s, g) => s + g[2], 0);
    return (
      <>
        <div className="guna-top">
          <span className="guna-score">
            {total}
            <small>/36</small>
          </span>
          <b>{u.guna}</b>
        </div>
        {GUNA_SAMPLE.map(([en, hi, v, max]) => (
          <div key={en} className="fr-gbar">
            <span>{lang === "hi" ? hi : en}</span>
            <div>
              <i style={{ width: `${(v / max) * 100}%` }} />
            </div>
            <b>
              {v}/{max}
            </b>
          </div>
        ))}
      </>
    );
  }
  if (kind === "forecast") {
    return (
      <>
        <MomentumGraph months={full.months2027} />
        <div className="fr-year" style={{ marginLeft: 30, marginTop: 18 }}>
          <h3>{full.years[0].year}</h3>
          <div className="fr-theme">{full.years[0].theme}</div>
          <p>{full.years[0].text}</p>
        </div>
      </>
    );
  }
  if (kind === "trio") {
    return ["love", "money", "career"].map((id) => (
      <div key={id} className="pl-mini">
        <b>{PRODUCT_COPY[id][lang].name}</b>
        <p>“{area(id).quote}”</p>
        <div className="fr-tip">
          <strong>{lang === "hi" ? "इस हफ़्ते करें" : "Try this week"}</strong>
          <p>{area(id).tips[0]}</p>
        </div>
      </div>
    ));
  }
  if (kind === "question") {
    const para = area("career").body.split("\n\n")[2] || area("career").body.split("\n\n")[0];
    return (
      <>
        <div className="pl-q">{u.q}</div>
        <p>{para}</p>
      </>
    );
  }
  if (kind === "monthly") {
    return (
      <>
        <div className="pl-q">{u.month}</div>
        {(lang === "hi" ? ["काम और पैसा", "प्रेम और परिवार", "मन और सेहत", "इस महीने का सबसे अच्छा इस्तेमाल"] : ["Work & money", "Love & family", "Mind & health", "Best use of this month"]).map((h) => (
          <div key={h} className="pl-row">
            <span>✦</span> {h}
          </div>
        ))}
        <div className="fr-tip">
          <strong>{lang === "hi" ? "इस महीने करें" : "This month"}</strong>
          <p>{area("career").tips[0]}</p>
        </div>
      </>
    );
  }
  if (kind === "qpack") {
    return u.qs.map((q, i) => (
      <div key={i} className="pl-row">
        <span>{i + 1}</span> {q}
      </div>
    ));
  }
  return null;
}

export default function ProductLanding({ slug }) {
  const cfg = LANDINGS[slug];
  const { lang: site } = useLang();
  const lang = site === "hi" ? "hi" : "en";
  const u = UI[lang];
  const t = cfg[lang];
  const price = PRODUCTS[cfg.item].price;
  const others = Object.keys(LANDINGS).filter((s) => s !== slug);
  const faq = COMMON_FAQ[lang];

  return (
    <div className="theme-dark" style={{ minHeight: "100vh" }}>
      <SiteHeader />
      <main className="wrap wrap-narrow pl">
        <div className="fr">
          <header className="pl-hero">
            <img src={cfg.img} alt="" className="pl-img" />
            <div className="pl-hero-in">
              <h1>{t.title}</h1>
              <p className="pl-tag">{t.tag}</p>
              <div className="pl-price">
                ₹{price}
                {cfg.item === "reading" && <s>₹599</s>}
                <small>{u.once}</small>
              </div>
              {!cfg.palm && <div className="pl-badge">{u.nopalm}</div>}
              <Link href={cfg.cta} className="lx-btn pl-cta">
                {lang === "hi" ? "अभी पाएँ" : "Get it now"} — ₹{price}
              </Link>
            </div>
          </header>

          <section>
            <div className="fr-eyebrow">{u.gets}</div>
            <ul className="pl-gets">
              {t.gets.map((g, i) => (
                <li key={i}>{g}</li>
              ))}
            </ul>
            {cfg.singles && (
              <p className="pl-singles">
                {u.singles}{" "}
                {cfg.singles.map((s, i) => (
                  <span key={s}>
                    <Link href={`/buy/${s}`}>{PRODUCT_COPY[s][lang].name}</Link>
                    {i < cfg.singles.length - 1 ? " · " : ""}
                  </span>
                ))}{" "}
                (₹{PRODUCTS.love.price} {u.each})
              </p>
            )}
          </section>

          <section>
            <div className="fr-eyebrow">{u.preview}</div>
            <div className="fr-card">
              <Preview kind={cfg.preview} lang={lang} u={u} />
              <p className="fr-small" style={{ marginTop: 12 }}>
                {u.sample}
              </p>
              {cfg.preview === "palm" && (
                <Link href="/sample-report" className="pl-link">
                  {u.seeSample} →
                </Link>
              )}
            </div>
          </section>

          <section>
            <div className="fr-eyebrow">{u.how}</div>
            <div className="pl-steps">
              {t.steps.map((s, i) => (
                <div key={i} className="pl-step">
                  <span>{i + 1}</span>
                  <p>{s}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="fr-eyebrow">{u.faq}</div>
            {faq.map(([q, a]) => (
              <details key={q} className="pl-faq">
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </section>

          <section>
            <div className="fr-eyebrow">{u.more}</div>
            <div className="buy-also">
              {others.map((s) => (
                <Link key={s} href={`/${s}`} className="buy-also-card">
                  <b>{LANDINGS[s][lang].title}</b>
                  <small>{LANDINGS[s][lang].tag}</small>
                  <span>₹{PRODUCTS[LANDINGS[s].item].price} →</span>
                </Link>
              ))}
            </div>
            <p className="fr-small fr-center" style={{ marginTop: 18 }}>
              {u.honest}
            </p>
          </section>
        </div>
      </main>
      <div className="pl-sticky">
        <span>
          {t.title} · <b>₹{price}</b>
        </span>
        <Link href={cfg.cta} className="lx-btn">
          {lang === "hi" ? "अभी पाएँ" : "Get it"}
        </Link>
      </div>
      <SiteFooter />
      <div className="pl-spacer" />
    </div>
  );
}
