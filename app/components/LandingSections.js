"use client";

import { useState } from "react";
import Link from "next/link";
import { useLang } from "./LangProvider";
import { LANDING } from "@/lib/landingContent";
import { REPORT_SECTIONS } from "@/lib/reportSections";
import { REVIEWS } from "@/lib/reviews";
import { HOUSE_SHAPES, polygonToPath } from "@/lib/kundliChartGeometry";

const ICON = {
  lock: <path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z" />,
  chart: <><rect x="4" y="4" width="16" height="16" /><path d="M4 4l16 16M20 4L4 20M12 4l8 8-8 8-8-8z" /></>,
  heart: <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />,
  shield: <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z M9 12l2 2 4-4" />,
};
const WHY_ICONS = ["lock", "chart", "heart", "shield"];

export function InsideReport() {
  const { lang } = useLang();
  const t = LANDING[lang];
  return (
    <section className="lx-section">
      <div className="wrap">
        <div className="lx-head" data-reveal>
          <p className="lx-kicker">{t.inside_kicker}</p>
          <h2 className="lx-h2">{t.inside_title}</h2>
          <p className="lx-sub">{t.inside_lead}</p>
        </div>
        <div className="lx-inside">
          <ol className="lx-chapters" data-reveal>
            {REPORT_SECTIONS.map((s, i) => (
              <li key={s.id}>
                <span className="num">{String(i + 1).padStart(2, "0")}</span>
                <span>{s.title[lang] || s.title.en}</span>
              </li>
            ))}
          </ol>
          <div className="lx-extras">
            {t.inside_extras.map(([h, p], i) => (
              <div key={h} className="lx-extra" data-reveal style={{ "--d": `${i * 80}ms` }}>
                <h3>{h}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Opt({ on, onClick, children }) {
  return (
    <button type="button" className={`lx-opt ${on ? "on" : ""}`} aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  );
}

export function HandQuiz() {
  const { lang, tr } = useLang();
  const t = LANDING[lang];
  const [shape, setShape] = useState(null);
  const [fingers, setFingers] = useState(null);
  const type = shape && fingers ? (shape === "square" ? (fingers === "short" ? "earth" : "air") : fingers === "short" ? "fire" : "water") : null;
  return (
    <section className="lx-section lx-quiz-sec">
      <div className="wrap">
        <div className="lx-quiz" data-reveal>
          <div>
            <p className="lx-kicker">{t.quiz_kicker}</p>
            <h2 className="lx-h2">{t.quiz_title}</h2>
            <p className="lx-sub">{t.quiz_lead}</p>
          </div>
          <div className="lx-quiz-box">
            <p className="lx-q">{t.quiz_q1}</p>
            <div className="lx-opts">
              <Opt on={shape === "square"} onClick={() => setShape("square")}>{t.quiz_q1_a}</Opt>
              <Opt on={shape === "rect"} onClick={() => setShape("rect")}>{t.quiz_q1_b}</Opt>
            </div>
            <p className="lx-q">{t.quiz_q2}</p>
            <div className="lx-opts">
              <Opt on={fingers === "short"} onClick={() => setFingers("short")}>{t.quiz_q2_a}</Opt>
              <Opt on={fingers === "long"} onClick={() => setFingers("long")}>{t.quiz_q2_b}</Opt>
            </div>
            <div className={`lx-result ${type ? "show" : ""}`} aria-live="polite">
              <div className="lx-result-inner">
                {type && (
                  <>
                    <p className="lx-result-label">
                      {t.quiz_result} <strong>{t.quiz_names[type]}</strong> {t.quiz_hand}
                    </p>
                    <p>{t.quiz_traits[type]}</p>
                    <p className="lx-result-more">{t.quiz_more}</p>
                    <div className="lx-actions">
                      <Link href="/get-reading" className="lx-btn">{tr("landing_cta")}</Link>
                      <button type="button" className="lx-link lx-linkbtn" onClick={() => { setShape(null); setFingers(null); }}>
                        {t.quiz_reset}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function WhyPalmara() {
  const { lang } = useLang();
  const t = LANDING[lang];
  return (
    <section className="lx-section">
      <div className="wrap">
        <div className="lx-head" data-reveal>
          <p className="lx-kicker">{t.why_kicker}</p>
          <h2 className="lx-h2">{t.why_title}</h2>
        </div>
        <div className="lx-why">
          {t.why.map(([h, p], i) => (
            <div key={h} className="lx-why-item" data-reveal style={{ "--d": `${i * 80}ms` }}>
              <span className="lx-why-icon" aria-hidden="true"><svg viewBox="0 0 24 24">{ICON[WHY_ICONS[i]]}</svg></span>
              <h3>{h}</h3>
              <p>{p}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Reviews() {
  const { lang } = useLang();
  const t = LANDING[lang];
  if (!REVIEWS.length) return null;
  return (
    <section className="lx-section">
      <div className="wrap">
        <div className="lx-head" data-reveal>
          <p className="lx-kicker">{t.reviews_kicker}</p>
          <h2 className="lx-h2">{t.reviews_title}</h2>
        </div>
        <div className="lx-reviews">
          {REVIEWS.map((r, i) => (
            <figure key={i} className="lx-review" data-reveal style={{ "--d": `${i * 80}ms` }}>
              <blockquote>“{r.text[lang] || r.text.en}”</blockquote>
              <figcaption>{r.name}{r.city ? `, ${r.city}` : ""}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  const { lang } = useLang();
  const t = LANDING[lang];
  const [open, setOpen] = useState(0);
  return (
    <section className="lx-section">
      <div className="wrap lx-faq-wrap">
        <div className="lx-head" data-reveal>
          <p className="lx-kicker">{t.faq_kicker}</p>
          <h2 className="lx-h2">{t.faq_title}</h2>
        </div>
        <div className="lx-faq" data-reveal>
          {t.faq.map(([q, a], i) => (
            <div key={q} className={`lx-faq-item ${open === i ? "open" : ""}`}>
              <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                <span>{q}</span>
                <span className="lx-faq-sign" aria-hidden="true" />
              </button>
              <div className="lx-faq-a">
                <div><p>{a}</p></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function KundliSection() {
  const { lang } = useLang();
  const t = LANDING[lang];
  return (
    <section className="lx-section lx-kundli-sec">
      <div className="wrap lx-kundli">
        <div className="lx-kundli-chart" data-reveal>
          <svg viewBox="-12 -12 324 324" role="img" aria-label={t.kundli_title}>
            {Object.entries(HOUSE_SHAPES).map(([n, shape], i) => (
              <g key={n} className="lx-house" style={{ "--i": i }}>
                <path d={polygonToPath(shape.points)} pathLength="1" />
                <text x={shape.anchor[0]} y={shape.anchor[1] - 4} className="hn">{n}</text>
                <text x={shape.anchor[0]} y={shape.anchor[1] + 10} className="hl">{t.kundli_houses[n - 1]}</text>
              </g>
            ))}
          </svg>
        </div>
        <div>
          <div className="lx-head" data-reveal>
            <p className="lx-kicker">{t.kundli_kicker}</p>
            <h2 className="lx-h2">{t.kundli_title}</h2>
            <p className="lx-sub">{t.kundli_lead}</p>
          </div>
          <ul className="lx-kpoints">
            {t.kundli_points.map(([h, p], i) => (
              <li key={i} data-reveal style={{ "--d": `${i * 80}ms` }}>
                <span className="lx-kdot" aria-hidden="true" />
                <h3>{h}</h3>
                <p className="lx-klong">{p}</p>
                <p className="lx-kshort">{t.kundli_points_short[i]}</p>
              </li>
            ))}
          </ul>
          <p className="lx-knote" data-reveal>{t.kundli_note}</p>
        </div>
      </div>
    </section>
  );
}

export function WhyAstrology() {
  const { lang } = useLang();
  const t = LANDING[lang];
  const [a, b, c] = t.why_astro_title;
  return (
    <section className="lx-section">
      <div className="wrap">
        <div className="lx-head" data-reveal>
          <p className="lx-kicker">{t.why_astro_kicker}</p>
          <h2 className="lx-h2 lx-why-astro-title">
            {a}<span>{b}</span>{c}
          </h2>
        </div>
        <div className="lx-why-astro" data-reveal>
          {t.why_astro_body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <div className="lx-pillars">
          {t.why_astro_pillars.map(([h, p], i) => (
            <div key={h} className="lx-pillar" data-reveal style={{ "--d": `${i * 90}ms` }}>
              <span className="lx-pillar-num">0{i + 1}</span>
              <h3>{h}</h3>
              <p>{p}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
