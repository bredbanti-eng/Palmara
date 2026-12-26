"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useLang } from "./LangProvider";

// Palm-line coordinates traced from each photo, in that photo's own pixels.
// The SVG uses the same viewBox + "slice" scaling as the photo, so the gold
// lines sit exactly on the real creases at every screen size.
const PHOTOS = {
  desktop: {
    src: "/images/hero-palm-desktop.webp",
    w: 1671,
    h: 941,
    origin: "1220px 600px",
    lines: {
      heart: "M1020 523 C1075 510 1150 488 1200 465 C1235 448 1258 430 1273 413",
      head: "M1367 467 C1320 480 1270 497 1230 514 C1180 538 1125 572 1080 610",
      life: "M1323 505 C1295 528 1262 565 1245 605 C1228 650 1214 700 1217 737",
      fate: "M1203 770 C1196 720 1191 660 1190 610 C1191 585 1194 565 1197 545",
    },
  },
  mobile: {
    src: "/images/hero-palm-mobile.webp",
    w: 941,
    h: 1672,
    origin: "450px 720px",
    lines: {
      heart: "M225 632 C280 620 340 604 390 585 C425 570 460 545 490 515",
      head: "M620 572 C570 585 510 605 460 625 C400 652 340 690 280 740",
      life: "M560 618 C530 645 495 690 475 740 C460 790 450 850 465 940",
      fate: "M425 940 C420 900 418 830 418 770 C419 730 421 700 425 670",
    },
  },
};
const LINE_IDS = ["heart", "head", "life", "fate"];

// Stages of the pinned scroll (0..1 over the section)
const STAGE_START = 0.12;
const STAGE_LEN = 0.17; // one per line
const KUNDLI_AT = STAGE_START + STAGE_LEN * 4; // 0.80

function PalmPhoto({ kind }) {
  const p = PHOTOS[kind];
  return (
    <svg className={`story-photo story-photo--${kind}`} viewBox={`0 0 ${p.w} ${p.h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <filter id={`glow-${kind}`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g className="story-zoom" style={{ transformOrigin: p.origin }}>
        <image href={p.src} width={p.w} height={p.h} />
        {LINE_IDS.map((id, i) => (
          <path key={id} d={p.lines[id]} className={`story-line story-line-${i}`} data-line={i} pathLength="1" filter={`url(#glow-${kind})`} />
        ))}
      </g>
    </svg>
  );
}

// North-Indian kundli grid drawn in gold, revealed at the end of the scroll
function KundliOverlay() {
  return (
    <svg className="story-kundli" viewBox="0 0 200 200" aria-hidden="true">
      <rect x="10" y="10" width="180" height="180" pathLength="1" />
      <path d="M10 10 L190 190 M190 10 L10 190" pathLength="1" />
      <path d="M100 10 L190 100 L100 190 L10 100 Z" pathLength="1" />
    </svg>
  );
}

export default function Hero3D() {
  const { tr } = useLang();
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    function update() {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / (total || 1)));
      el.style.setProperty("--p", p.toFixed(4));

      // which palm line is in focus (-1 = none)
      let active = -1;
      if (p >= STAGE_START && p < KUNDLI_AT) active = Math.min(3, Math.floor((p - STAGE_START) / STAGE_LEN));
      el.dataset.active = String(active);
      el.dataset.kundli = p >= KUNDLI_AT ? "1" : "0";
      el.dataset.intro = p < STAGE_START * 0.6 ? "1" : "0";

      // zoom from 1 to 1.28 through the line stages, ease back for the kundli
      const zIn = Math.min(1, Math.max(0, (p - STAGE_START * 0.5) / 0.25));
      const zOut = Math.min(1, Math.max(0, (p - KUNDLI_AT) / 0.12));
      const zoom = reduce ? 1 : 1 + 0.28 * zIn - 0.14 * zOut;
      el.style.setProperty("--zoom", zoom.toFixed(4));
    }
    function onScroll() {
      if (!raf) raf = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={sectionRef} className="story" data-active="-1" data-kundli="0" data-intro="1">
      <div className="story-sticky">
        <PalmPhoto kind="desktop" />
        <PalmPhoto kind="mobile" />
        <div className="story-shade" aria-hidden="true" />
        <KundliOverlay />

        <div className="wrap story-content">
          <div className="story-intro">
            <div className="trust-row trust-row--dark">
              <span className="trust-item">{tr("trust_1")}</span>
              <span className="trust-dot" aria-hidden="true">·</span>
              <span className="trust-item">{tr("trust_2")}</span>
              <span className="trust-dot" aria-hidden="true">·</span>
              <span className="trust-item">{tr("trust_3")}</span>
            </div>
            <h1 className="story-title">{tr("landing_headline")}</h1>
            <p className="story-sub">{tr("landing_sub")}</p>
            <div className="story-actions">
              <Link href="/get-reading" className="btn btn-gold">
                {tr("landing_cta")}
              </Link>
              <span className="story-hint">{tr("story_scroll_hint")} ↓</span>
            </div>
          </div>

          {LINE_IDS.map((id, i) => (
            <div key={id} className="story-card" data-card={i}>
              <span className="story-card-num">0{i + 1}</span>
              <h2>{tr(`story_${id}_title`)}</h2>
              <p>{tr(`story_${id}_body`)}</p>
            </div>
          ))}

          <div className="story-card story-card--final" data-card="final">
            <h2>{tr("story_kundli_title")}</h2>
            <p>{tr("story_kundli_body")}</p>
            <Link href="/get-reading" className="btn btn-gold">
              {tr("landing_cta")}
            </Link>
          </div>
        </div>

        <div className="story-progress" aria-hidden="true">
          {LINE_IDS.map((id, i) => (
            <span key={id} data-dot={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
