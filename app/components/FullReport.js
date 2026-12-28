"use client";

import { HOUSE_SHAPES, signIndexForHouse } from "@/lib/kundliChartGeometry";
import { getRashiName, PLANET_NAMES, PLANET_ABBR } from "@/lib/vedicKnowledge";
import { getLuckyCard } from "@/lib/lucky";
import { buildPalmSnapshot } from "@/lib/palmSnapshot";
import { palmLinePaths } from "@/lib/palmLines";
import {
  PLANET_ORDER,
  PLANET_GLYPH,
  planetStrength,
  elementBalance,
  dashaTimeline,
  d9Houses,
  nakshatraCard,
  fmtMonthYear,
} from "@/lib/reportFacts";

const LINE_COLORS = { heart: "#ff8fa3", head: "#7fd1ff", life: "#f6d77a", fate: "#b8f28a" };
const DASHA_COLORS = { mercury: "#7fd1ff", ketu: "#b9a7d8", venus: "#f2c4cf", sun: "#f6b04a", moon: "#e9e6df", mars: "#e8735a", rahu: "#8fa3b8", jupiter: "#f6d77a", saturn: "#6f86c7" };

export const FR_UI = {
  en: {
    kicker: "Your palm + Vedic chart reading",
    born: "Born",
    hand: "Hand type",
    lagna: "Lagna",
    moon: "Moon sign",
    nak: "Nakshatra",
    pada: "Pada",
    inside: "Inside",
    contents: "What's in your reading",
    glance: "You, in one page",
    gifts: "Your gifts",
    watch: "Watch out for",
    lucky: "Your Lucky Card",
    l_colour: "Colour",
    l_day: "Day",
    l_number: "Number",
    l_gem: "Gemstone",
    l_dir: "Direction",
    lucky_note: "From your Moon sign, ruled by",
    lucky_note2: "Traditional links, not a guarantee.",
    palm: "What your palm says",
    line: { heart: "Heart line", head: "Head line", life: "Life line", fate: "Fate line" },
    palm_cap: "Lines marked from your hand's shape",
    kundli: "Your Kundli",
    sun: "Sun",
    elements: "Your element balance",
    star: "Your birth star",
    symbol: "Symbol",
    deity: "Deity",
    ruler: "Ruler",
    animal: "Animal",
    gana: "Nature",
    planets: "Your nine planets",
    planets_lede: "Each planet is like a department in your life. Here's where yours sit, how comfortable each one is there (by traditional own / friend / enemy sign rules), and what it means for you.",
    house: "house",
    dasha: "Your life periods",
    dasha_lede: "In Vedic astrology, life moves through planetary periods called Mahadashas. Each planet takes charge for a set number of years and colours that chapter of your life. Yours, from your Moon's exact position at birth:",
    here: "You are here",
    inside_period: "Inside your current period",
    next: "What's next",
    d9: "Your Navamsa (D9) chart",
    d9_sub: "the marriage chart",
    areas: {
      nature: "Your nature",
      love: "Love & marriage",
      career: "Career & purpose",
      money: "Money & wealth",
      health: "Health & energy",
      family: "Family & home",
      spirit: "Your inner world",
    },
    try_week: "Try this week",
    fields: "Fields that suit you",
    year_glance: "at a glance",
    graph_note: "How much momentum each month tends to carry for you, from your chart's general themes. A mood guide, not a prediction.",
    years: "Your next five years",
    years_lede: "Themes to lean into from a traditional reading of your chart, not fixed predictions. Use them like a compass, not a GPS.",
    last: "A last word for you",
    method:
      "This reading combines Samudrik Shastra (palmistry) with your sidereal (Lahiri) Vedic birth chart, calculated from your date, time and place of birth. It is offered for reflection and guidance, not as a guarantee of events or as medical, legal or financial advice.",
    download: "Download PDF",
    share: "Share my card",
    share_story: "Share your Palm Archetype card on Instagram",
    archetype_eyebrow: "MY PALM ARCHETYPE",
    i_am: "I am",
    whats_yours: "What's your palm type?",
    lucky_colour: "Lucky colour",
    lucky_number: "Lucky number",
    get_yours: "Get yours at palmara.in",
    my_reading: "MY PALM + VEDIC CHART",
    min: "min",
    moon_basis: "Birth time unknown, so houses are counted from your Moon sign.",
  },
  hi: {
    kicker: "आपकी हथेली + वैदिक कुंडली रीडिंग",
    born: "जन्म",
    hand: "हाथ का प्रकार",
    lagna: "लग्न",
    moon: "चंद्र राशि",
    nak: "नक्षत्र",
    pada: "पद",
    inside: "अंदर क्या है",
    contents: "आपकी रीडिंग में क्या है",
    glance: "एक पन्ने में आप",
    gifts: "आपकी ख़ूबियाँ",
    watch: "इन बातों का ध्यान रखें",
    lucky: "आपका लकी कार्ड",
    l_colour: "रंग",
    l_day: "दिन",
    l_number: "अंक",
    l_gem: "रत्न",
    l_dir: "दिशा",
    lucky_note: "आपकी चंद्र राशि से, स्वामी",
    lucky_note2: "पारंपरिक मान्यता, कोई गारंटी नहीं।",
    palm: "आपकी हथेली क्या कहती है",
    line: { heart: "हृदय रेखा", head: "मस्तिष्क रेखा", life: "जीवन रेखा", fate: "भाग्य रेखा" },
    palm_cap: "रेखाएँ आपके हाथ की बनावट के आधार पर दिखाई गई हैं",
    kundli: "आपकी कुंडली",
    sun: "सूर्य",
    elements: "आपका तत्व संतुलन",
    star: "आपका जन्म नक्षत्र",
    symbol: "प्रतीक",
    deity: "देवता",
    ruler: "स्वामी",
    animal: "पशु",
    gana: "गण",
    planets: "आपके नौ ग्रह",
    planets_lede: "हर ग्रह आपकी ज़िंदगी के एक विभाग जैसा है। आपके ग्रह कहाँ बैठे हैं, वहाँ कितने सहज हैं (पारंपरिक स्व / मित्र / शत्रु राशि नियम से), और आपके लिए इसका क्या मतलब है।",
    house: "भाव",
    dasha: "आपकी जीवन दशाएँ",
    dasha_lede: "वैदिक ज्योतिष में ज़िंदगी ग्रहों की दशाओं से होकर गुज़रती है। हर ग्रह कुछ सालों तक कमान संभालता है और उस दौर को अपना रंग देता है। जन्म के समय आपके चंद्रमा की सटीक स्थिति से निकाली गई आपकी दशाएँ:",
    here: "आप यहाँ हैं",
    inside_period: "मौजूदा दशा के अंदर",
    next: "आगे क्या",
    d9: "आपकी नवांश (D9) कुंडली",
    d9_sub: "विवाह की कुंडली",
    areas: {
      nature: "आपका स्वभाव",
      love: "प्रेम और विवाह",
      career: "करियर और उद्देश्य",
      money: "धन और संपत्ति",
      health: "सेहत और ऊर्जा",
      family: "परिवार और घर",
      spirit: "आपकी अंदरूनी दुनिया",
    },
    try_week: "इस हफ़्ते करें",
    fields: "आपके लिए सही क्षेत्र",
    year_glance: "एक नज़र में",
    graph_note: "हर महीने आपके लिए कितनी रफ़्तार रहती है, आपकी कुंडली के सामान्य संकेतों से। यह मूड गाइड है, भविष्यवाणी नहीं।",
    years: "आपके अगले पाँच साल",
    years_lede: "आपकी कुंडली की पारंपरिक व्याख्या से निकले विषय, पक्की भविष्यवाणी नहीं। इन्हें कम्पास की तरह इस्तेमाल करें, GPS की तरह नहीं।",
    last: "आपके लिए आख़िरी बात",
    method:
      "यह रीडिंग सामुद्रिक शास्त्र (हस्तरेखा) और आपकी निरयण (लाहिड़ी) वैदिक जन्म कुंडली को मिलाकर बनी है, जो आपकी जन्म तिथि, समय और स्थान से निकाली गई है। यह विचार और मार्गदर्शन के लिए है, किसी घटना की गारंटी या चिकित्सा, कानूनी या वित्तीय सलाह नहीं।",
    download: "PDF डाउनलोड करें",
    share: "मेरा कार्ड शेयर करें",
    share_story: "अपना पाम आर्केटाइप कार्ड इंस्टाग्राम पर शेयर करें",
    archetype_eyebrow: "मेरी हथेली का स्वभाव",
    i_am: "मैं हूँ",
    whats_yours: "आपका पाम टाइप क्या है?",
    lucky_colour: "लकी रंग",
    lucky_number: "लकी नंबर",
    get_yours: "अपना बनवाएँ palmara.in पर",
    my_reading: "मेरी हथेली + वैदिक कुंडली",
    min: "मिनट",
    moon_basis: "जन्म समय पता नहीं, इसलिए भाव आपकी चंद्र राशि से गिने गए हैं।",
  },
};

const AREA_ICONS = {
  nature: <path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z" />,
  love: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
  career: (
    <>
      <path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z" />
      <path d="M5 21h14" />
    </>
  ),
  money: (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="3" />
      <path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6" />
      <path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" />
    </>
  ),
  health: (
    <>
      <path d="M12 21V11" />
      <path d="M12 13c-5 0-8-3-8-8 5 0 8 3 8 8z" />
      <path d="M12 11c0-4 3-7 8-7 0 5-3 7-8 7z" />
    </>
  ),
  family: (
    <>
      <path d="M3 11l9-7 9 7" />
      <path d="M5 10v10h14V10" />
      <path d="M10 20v-5h4v5" />
    </>
  ),
  spirit: (
    <>
      <path d="M12 3c2 3 2 6 0 9-2-3-2-6 0-9z" />
      <path d="M12 12c3-2 6-2 9 0-3 2-6 2-9 0z" />
      <path d="M12 12c-3-2-6-2-9 0 3 2 6 2 9 0z" />
      <path d="M5 18c2 2 4.5 3 7 3s5-1 7-3" />
    </>
  ),
};

function Paras({ text, className }) {
  return String(text || "")
    .split(/\n\s*\n/)
    .filter((t) => t.trim())
    .map((t, i) => (
      <p key={i} className={className}>
        {t.trim()}
      </p>
    ));
}

export function KundliSvg({ baseSign, planetsByHouse, lang, max = 380 }) {
  return (
    <svg className="fr-kundli" style={{ maxWidth: max }} viewBox="-6 -6 312 312" aria-label="Kundli">
      <rect x="0" y="0" width="300" height="300" fill="rgba(246,215,122,0.04)" stroke="#f6d77a" strokeWidth="2" />
      <g stroke="#d9a63a" strokeWidth="1.4" fill="none">
        <line x1="0" y1="0" x2="300" y2="300" />
        <line x1="300" y1="0" x2="0" y2="300" />
        <polygon points="150,0 300,150 150,300 0,150" />
      </g>
      <g fontFamily="Mukta, sans-serif" textAnchor="middle">
        {Object.entries(HOUSE_SHAPES).map(([h, shape]) => {
          const [x, y] = shape.anchor;
          const list = planetsByHouse[h] || [];
          return (
            <g key={h}>
              <text x={x} y={y - 6} fill="#cdb991" fontSize="11">
                {signIndexForHouse(baseSign, Number(h)) + 1}
              </text>
              {list.length > 0 && (
                <text x={x} y={y + 12} fill="#f6d77a" fontSize="13.5" fontWeight="700">
                  {list.map((k) => PLANET_ABBR[k]?.[lang] || k).join(" ")}
                </text>
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
}

function Donut({ data }) {
  const C = 2 * Math.PI * 60;
  let off = 0;
  const top = [...data].sort((a, b) => b.pct - a.pct);
  return (
    <svg viewBox="0 0 160 160" width="170" aria-hidden="true">
      <circle cx="80" cy="80" r="60" fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="22" />
      {data.map((e) => {
        if (!e.pct) return null;
        const len = (C * e.pct) / 100;
        const el = (
          <circle
            key={e.key}
            cx="80"
            cy="80"
            r="60"
            fill="none"
            stroke={e.color}
            strokeWidth="22"
            strokeDasharray={`${Math.max(len - 3, 1)} ${C}`}
            strokeDashoffset={-off}
            transform="rotate(-90 80 80)"
          />
        );
        off += len;
        return el;
      })}
      <text x="80" y="78" textAnchor="middle" fill="#fbf1dc" fontFamily="Rozha One, serif" fontSize="21">
        {top[0]?.label}
      </text>
      {top[1]?.pct === top[0]?.pct && (
        <text x="80" y="97" textAnchor="middle" fill="#cdb991" fontFamily="Mukta, sans-serif" fontSize="12">
          + {top[1].label}
        </text>
      )}
    </svg>
  );
}

export function MomentumGraph({ months }) {
  const W = 340, H = 160;
  const n = months.length || 1;
  const xs = months.map((_, i) => 20 + (i * (W - 40)) / Math.max(n - 1, 1));
  const ys = months.map((m) => H - 22 - ((Math.min(10, Math.max(1, m.momentum)) - 1) * (H - 60)) / 9);
  const pts = xs.map((x, i) => `${x.toFixed(1)},${ys[i].toFixed(1)}`).join(" ");
  const area = `M${xs[0]},${H - 22} L${pts.replace(/ /g, " L")} L${xs[n - 1]},${H - 22} Z`;
  const peaks = months
    .map((m, i) => ({ ...m, i }))
    .sort((a, b) => b.momentum - a.momentum)
    .slice(0, 3)
    .map((p) => p.i);
  return (
    <svg className="fr-graph" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <defs>
        <linearGradient id="frga" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6d77a" stopOpacity=".35" />
          <stop offset="1" stopColor="#f6d77a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#frga)" />
      <polyline points={pts} fill="none" stroke="#f6d77a" strokeWidth="2.5" strokeLinejoin="round" />
      {months.map((m, i) => (
        <g key={i}>
          <circle cx={xs[i]} cy={ys[i]} r={peaks.includes(i) ? 5 : 3.2} fill={peaks.includes(i) ? "#f6d77a" : "#d9a63a"} />
          <text x={xs[i]} y={H - 6} textAnchor="middle" fill="#cdb991" fontSize="10" fontFamily="Mukta, sans-serif">
            {String(m.month).slice(0, 3)}
          </text>
          {peaks.includes(i) && (
            <text x={xs[i]} y={ys[i] - 10} textAnchor="middle" fill="#fbf1dc" fontSize="9.5" fontFamily="Mukta, sans-serif">
              {m.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

function DashaBar({ items, now, height = 46, colorOf, labelOf, hereLabel = "" }) {
  const start = items[0].start.getTime();
  const end = items[items.length - 1].end.getTime();
  const span = end - start;
  const pos = (d) => `${Math.min(100, Math.max(0, ((d.getTime() - start) / span) * 100))}%`;
  return (
    <>
      <div className="fr-dbar" style={{ height }}>
        {items.map((p, i) => (
          <span key={i} style={{ width: `${((p.end - p.start) / span) * 100}%`, background: colorOf(p) }}>
            {labelOf(p)}
          </span>
        ))}
        {now && <div className="fr-now" data-label={hereLabel} style={{ left: pos(now) }} />}
      </div>
      <div className="fr-dyears">
        {(() => {
          // skip year labels that would collide (short periods sit close together)
          let last = -100;
          const marks = [...items.map((p) => p.start), new Date(end)];
          return marks.map((d, i) => {
            const pct = ((d.getTime() - start) / span) * 100;
            const isLast = i === marks.length - 1;
            if (!isLast && pct - last < 11) return null;
            if (isLast && pct - last < 11) return null;
            last = pct;
            return (
              <span key={i} style={{ left: `${Math.min(100, pct)}%` }} className={isLast ? "end" : i === 0 ? "start" : ""}>
                {d.getFullYear()}
              </span>
            );
          });
        })()}
      </div>
    </>
  );
}

// Palm archetypes for the share card, from the traditional four hand types.
const ARCHETYPE = {
  earth: { en: { name: "The Builder", traits: "Steady · Practical · Loyal" }, hi: { name: "निर्माता", traits: "स्थिर · व्यावहारिक · वफ़ादार" } },
  air: { en: { name: "The Thinker", traits: "Curious · Quick · Expressive" }, hi: { name: "विचारक", traits: "जिज्ञासु · तेज़ · बातूनी" } },
  fire: { en: { name: "The Spark", traits: "Bold · Driven · Warm" }, hi: { name: "चिंगारी", traits: "निडर · जोशीला · गर्मजोश" } },
  water: { en: { name: "The Feeler", traits: "Intuitive · Caring · Deep" }, hi: { name: "संवेदनशील मन", traits: "सहज · परवाह करने वाला · गहरा" } },
};

export default function FullReport({ report, full, lang: rawLang = "en", palmPhoto, onDownloadPdf, downloading }) {
  const lang = rawLang === "hi" ? "hi" : "en";
  const u = FR_UI[lang];
  const chart = report.chart;
  const first = (report.name || "").split(" ")[0];
  const snapshot = buildPalmSnapshot(report.hand_shape, report.seed ?? 1, lang);
  const lucky = getLuckyCard(chart);
  const elements = chart ? elementBalance(chart).map((e) => ({ ...e, label: e[lang] })) : null;
  const dasha = chart ? dashaTimeline(chart, report.dob, report.birth_time) : null;
  const d9 = chart ? d9Houses(chart) : null;
  const star = chart ? nakshatraCard(chart, lang) : null;
  const lines = palmPhoto ? palmLinePaths(palmPhoto.landmarks, palmPhoto.w, palmPhoto.h) : null;
  const areaIds = ["nature", "love", "career", "money", "health", "family", "spirit"];
  const areas = areaIds.map((id) => (full.areas || []).find((a) => a.id === id)).filter(Boolean);
  const planetText = Object.fromEntries((full.planets || []).map((p) => [p.key, p.text]));
  const planetsByHouse = {};
  if (chart) for (const k of PLANET_ORDER) {
    const p = chart.planets?.[k];
    if (p?.house) (planetsByHouse[p.house] = planetsByHouse[p.house] || []).push(k);
  }
  const fy = full.forecastYear || new Date().getFullYear() + 1;

  const toc = [
    ["glance", u.glance, 2],
    ["palm", u.palm, 4],
    chart && ["kundli", u.kundli, 4],
    chart && ["planets", u.planets, 5],
    dasha && ["dasha", u.dasha, 3],
    ...areas.map((a) => [a.id, u.areas[a.id], 4]),
    ["years", u.years, 4],
  ].filter(Boolean);
  let num = 0;
  const eyebrow = (txt) => {
    num += 1;
    return (
      <div className="fr-eyebrow">
        {String(num).padStart(2, "0")} · {txt}
      </div>
    );
  };

  async function shareCard() {
    // 9:16 "Palm Archetype Card" for Instagram Stories. Built from this
    // reading only: hand type, Moon sign, nakshatra, lucky colour/number and
    // the one-line summary. No birth date, time, place or palm photo.
    const W = 1080, H = 1920;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d");
    try {
      await document.fonts.ready;
    } catch {}
    const shape = ARCHETYPE[report.hand_shape] ? report.hand_shape : "earth";
    const arch = ARCHETYPE[shape];
    const SERIF = lang === "hi" ? '"Mukta", sans-serif' : '"Rozha One", serif';
    const bg = g.createRadialGradient(W / 2, 640, 40, W / 2, 900, 1300);
    bg.addColorStop(0, "#5a1220");
    bg.addColorStop(0.55, "#2a0a10");
    bg.addColorStop(1, "#120507");
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    // stars
    let seed = (report.seed || 7) * 9301;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 90; i++) {
      g.fillStyle = `rgba(246,215,122,${0.15 + rnd() * 0.45})`;
      g.beginPath();
      g.arc(rnd() * W, rnd() * H, 1 + rnd() * 2.2, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = "rgba(217,166,58,.7)";
    g.lineWidth = 3;
    g.strokeRect(44, 44, W - 88, H - 88);
    g.lineWidth = 1.2;
    g.strokeRect(60, 60, W - 120, H - 120);
    g.textAlign = "center";
    g.fillStyle = "#f6d77a";
    g.font = '64px "Rozha One", serif';
    g.fillText(lang === "hi" ? "पालमारा" : "Palmara", W / 2, 200);
    g.fillStyle = "#cdb991";
    g.font = '600 30px "Mukta", sans-serif';
    g.fillText(u.archetype_eyebrow, W / 2, 252);
    // element emblem
    const cx = W / 2, cy = 470;
    const glow = g.createRadialGradient(cx, cy, 20, cx, cy, 230);
    glow.addColorStop(0, "rgba(246,215,122,.35)");
    glow.addColorStop(1, "rgba(246,215,122,0)");
    g.fillStyle = glow;
    g.beginPath();
    g.arc(cx, cy, 230, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#f6d77a";
    g.lineWidth = 5;
    g.beginPath();
    g.arc(cx, cy, 150, 0, Math.PI * 2);
    g.stroke();
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(cx, cy, 172, 0, Math.PI * 2);
    g.stroke();
    for (let i = 0; i < 12; i++) {
      const t = (i / 12) * Math.PI * 2;
      g.beginPath();
      g.moveTo(cx + Math.cos(t) * 172, cy + Math.sin(t) * 172);
      g.lineTo(cx + Math.cos(t) * 188, cy + Math.sin(t) * 188);
      g.stroke();
    }
    const up = shape === "fire" || shape === "air";
    const r = 78;
    g.lineWidth = 7;
    g.lineJoin = "round";
    g.beginPath();
    if (up) {
      g.moveTo(cx, cy - r);
      g.lineTo(cx + r * 0.95, cy + r * 0.62);
      g.lineTo(cx - r * 0.95, cy + r * 0.62);
    } else {
      g.moveTo(cx, cy + r);
      g.lineTo(cx + r * 0.95, cy - r * 0.62);
      g.lineTo(cx - r * 0.95, cy - r * 0.62);
    }
    g.closePath();
    g.stroke();
    if (shape === "air" || shape === "earth") {
      const y = up ? cy + 5 : cy - 5;
      g.beginPath();
      g.moveTo(cx - r * 0.75, y);
      g.lineTo(cx + r * 0.75, y);
      g.stroke();
    }
    // archetype name
    g.fillStyle = "#cdb991";
    g.font = '600 34px "Mukta", sans-serif';
    g.fillText(u.i_am, W / 2, 730);
    g.fillStyle = "#fbf1dc";
    g.font = `${lang === "hi" ? "700 120px" : "128px"} ${SERIF}`;
    g.fillText(arch[lang].name, W / 2, 855);
    g.fillStyle = "#f6d77a";
    g.font = '600 38px "Mukta", sans-serif';
    g.fillText(arch[lang].traits, W / 2, 930);
    // one line
    g.fillStyle = "#fbf1dc";
    g.font = `${lang === "hi" ? "500 40px" : "40px"} ${SERIF}`;
    const words = String(full.oneLine || "").split(" ");
    const ls = [];
    let line = "";
    for (const w of words) {
      if (g.measureText(line + " " + w).width > W - 260 && line) {
        ls.push(line);
        line = w;
      } else line = line ? line + " " + w : w;
    }
    if (line) ls.push(line);
    const qs = ls.slice(0, 3);
    if (qs.length) {
      qs[0] = "“" + qs[0];
      qs[qs.length - 1] += "”";
    }
    qs.forEach((l, i) => g.fillText(l, W / 2, 1025 + i * 56));
    // facts grid
    const facts = [
      [u.moon, chart?.moonSignIndex != null ? getRashiName(chart.moonSignIndex, lang) : "—"],
      [u.nak, star?.name || "—"],
      [u.lucky_colour, lucky ? lucky.colour[lang] : "—", lucky?.hex],
      [u.lucky_number, lucky ? String(lucky.number) : "—"],
    ];
    facts.forEach(([k, v, hex], i) => {
      const x = i % 2 ? W * 0.73 : W * 0.27, y = 1265 + Math.floor(i / 2) * 170;
      g.fillStyle = "rgba(255,240,210,.05)";
      g.strokeStyle = "rgba(246,215,122,.35)";
      g.lineWidth = 2;
      g.beginPath();
      if (g.roundRect) g.roundRect(x - 215, y - 75, 430, 150, 26);
      else g.rect(x - 215, y - 75, 430, 150);
      g.fill();
      g.stroke();
      g.fillStyle = "#cdb991";
      g.font = '600 26px "Mukta", sans-serif';
      g.fillText(k, x, y - 25);
      let size = 46;
      g.font = `${size}px "Rozha One", "Mukta", serif`;
      while (g.measureText(v).width > (hex ? 330 : 390) && size > 26) g.font = `${(size -= 2)}px "Rozha One", "Mukta", serif`;
      const tw = g.measureText(v).width;
      if (hex) {
        g.fillStyle = hex;
        g.beginPath();
        g.arc(x - tw / 2 - 26, y + 25, 15, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#f6d77a";
        g.fillText(v, x + 16, y + 40);
      } else {
        g.fillStyle = "#f6d77a";
        g.fillText(v, x, y + 40);
      }
    });
    g.strokeStyle = "rgba(246,215,122,.35)";
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(W / 2 - 160, 1640);
    g.lineTo(W / 2 + 160, 1640);
    g.stroke();
    g.fillStyle = "#fbf1dc";
    g.font = `${lang === "hi" ? "700 46px" : "48px"} ${SERIF}`;
    g.fillText(u.whats_yours, W / 2, 1730);
    g.fillStyle = "#f6d77a";
    g.font = '700 40px "Mukta", sans-serif';
    g.fillText("palmara.in", W / 2, 1795);
    const blob = await new Promise((r) => c.toBlob(r, "image/png"));
    const file = new File([blob], "my-palmara-card.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text: "palmara.in" });
        return;
      } catch {}
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = file.name;
    a.click();
  }

  return (
    <div className="fr" lang={lang}>
      {/* cover */}
      <header className="fr-cover">
        <div className="fr-cover-in">
          <div className="fr-brand">Palmara</div>
          <div className="fr-kicker">{u.kicker}</div>
          <h1>{report.name}</h1>
          <div className="fr-born">
            {u.born} {report.dob}
            {report.birth_time && !report.birth_time_unknown ? ` · ${report.birth_time}` : ""} · {report.birth_place}
          </div>
          <div className="fr-badges">
            <div className="fr-badge">
              <small>{u.hand}</small>
              <span>{snapshot.handShape.label}</span>
            </div>
            {chart?.ascendantSignIndex != null && (
              <div className="fr-badge">
                <small>{u.lagna}</small>
                <span>{getRashiName(chart.ascendantSignIndex, lang)}</span>
              </div>
            )}
            {chart?.moonSignIndex != null && (
              <div className="fr-badge">
                <small>{u.moon}</small>
                <span>{getRashiName(chart.moonSignIndex, lang)}</span>
              </div>
            )}
            {star && (
              <div className="fr-badge">
                <small>{u.nak}</small>
                <span>
                  {star.name} · {u.pada} {star.pada}
                </span>
              </div>
            )}
          </div>
        </div>
      </header>

      <section>
        <div className="fr-eyebrow">{u.inside}</div>
        <h2>{u.contents}</h2>
        <ol className="fr-toc">
          {toc.map(([id, label, m]) => (
            <li key={id}>
              <a href={`#fr-${id}`}>
                {label}
                <span>
                  {m} {u.min}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </section>

      {/* glance */}
      <section id="fr-glance">
        {eyebrow(u.glance)}
        <h2>{u.glance}</h2>
        <div className="fr-grid2">
          <div className="fr-card fr-list">
            <h3>{u.gifts}</h3>
            <ul>{(full.gifts || []).map((g, i) => <li key={i}>{g}</li>)}</ul>
          </div>
          <div className="fr-card fr-list">
            <h3>{u.watch}</h3>
            <ul>{(full.watchOuts || []).map((g, i) => <li key={i}>{g}</li>)}</ul>
          </div>
        </div>
        {lucky && (
          <div className="fr-lucky">
            <div className="fr-orb" style={{ background: `radial-gradient(circle at 35% 30%, #fff, ${lucky.hex} 70%)` }}>
              {lucky.number}
            </div>
            <div>
              <div className="fr-lucky-t">{u.lucky}</div>
              <dl>
                <dt>{u.l_colour}</dt>
                <dd>{lucky.colour[lang]}</dd>
                <dt>{u.l_day}</dt>
                <dd>{lucky.day[lang]}</dd>
                <dt>{u.l_number}</dt>
                <dd>{lucky.number}</dd>
                <dt>{u.l_gem}</dt>
                <dd>{lucky.gem[lang]}</dd>
                <dt>{u.l_dir}</dt>
                <dd>{lucky.direction[lang]}</dd>
              </dl>
              <p className="fr-small">
                {u.lucky_note} {lucky.planet[lang]}. {u.lucky_note2}
              </p>
            </div>
          </div>
        )}
        {full.oneLine && <div className="fr-quote">“{full.oneLine}”</div>}
        <div className="fr-share">
          <div>
            <b>{(ARCHETYPE[report.hand_shape] || ARCHETYPE.earth)[lang].name}</b>
            <span>{u.share_story}</span>
          </div>
          <button className="fr-gold" onClick={shareCard}>
            {u.share}
          </button>
        </div>
      </section>

      {/* palm */}
      <section id="fr-palm">
        {eyebrow(lang === "hi" ? "सामुद्रिक शास्त्र" : "Samudrik Shastra")}
        <h2>{u.palm}</h2>
        <div className="fr-palm-wrap">
          {palmPhoto && lines ? (
            <div>
              <div className="fr-photo">
                <img alt="" src={palmPhoto.src} />
                <svg viewBox={`0 0 ${palmPhoto.w} ${palmPhoto.h}`}>
                  {Object.entries(lines).map(([k, l]) => (
                    <path key={k} d={l.d} fill="none" stroke={LINE_COLORS[k]} strokeWidth={palmPhoto.w / 110} strokeLinecap="round" opacity=".95" />
                  ))}
                </svg>
                <div className="fr-cap">{u.palm_cap}</div>
              </div>
              <div className="fr-legend">
                {Object.keys(LINE_COLORS).map((k) => (
                  <span key={k}>
                    <i style={{ background: LINE_COLORS[k] }} />
                    {u.line[k]}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <svg viewBox="0 0 200 260" width="190" aria-hidden="true" className="fr-handsvg">
              <path
                d="M60 250 C40 200 36 160 40 130 L36 70 C35 58 52 56 54 70 L58 118 L60 40 C60 26 78 26 78 40 L80 112 L86 30 C87 16 105 17 104 32 L102 112 L112 46 C114 33 131 35 129 50 L122 130 C134 116 150 104 160 112 C168 118 160 130 152 140 C136 160 128 190 124 250 Z"
                fill="rgba(246,215,122,0.05)"
                stroke="#d9a63a"
                strokeWidth="2"
              />
              <path d="M56 150 C80 140 110 138 132 132" fill="none" stroke={LINE_COLORS.heart} strokeWidth="3" strokeLinecap="round" />
              <path d="M54 166 C80 164 104 170 124 182" fill="none" stroke={LINE_COLORS.head} strokeWidth="2.6" strokeLinecap="round" />
              <path d="M126 140 C104 176 102 214 110 246" fill="none" stroke={LINE_COLORS.life} strokeWidth="2.6" strokeLinecap="round" />
              <path d="M90 246 C88 214 89 190 92 160" fill="none" stroke={LINE_COLORS.fate} strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
          <div>
            <p>
              <b>{snapshot.handShape.label}.</b>
            </p>
            <Paras text={full.handIntro} />
          </div>
        </div>
        {["heart", "head", "life", "fate"].map((k) =>
          full[k] ? (
            <div key={k} className="fr-line" style={{ borderColor: LINE_COLORS[k] }}>
              <span className="fr-tag" style={{ background: LINE_COLORS[k] }}>
                {u.line[k]}
              </span>
              <h3>{full[k].title}</h3>
              <Paras text={full[k].body} />
            </div>
          ) : null
        )}
      </section>

      {/* kundli */}
      {chart && (
        <section id="fr-kundli">
          {eyebrow(lang === "hi" ? "जन्म कुंडली" : "Janma Kundli")}
          <h2>{u.kundli}</h2>
          <KundliSvg baseSign={chart.houseBaseSignIndex} planetsByHouse={planetsByHouse} lang={lang} />
          {chart.chartBasis !== "lagna" && <p className="fr-small fr-center">{u.moon_basis}</p>}
          <div className="fr-facts">
            {chart.ascendantSignIndex != null && (
              <div>
                <small>{u.lagna}</small>
                <span>{getRashiName(chart.ascendantSignIndex, lang)}</span>
              </div>
            )}
            <div>
              <small>{u.moon}</small>
              <span>{getRashiName(chart.moonSignIndex, lang)}</span>
            </div>
            {chart.planets?.sun && (
              <div>
                <small>{u.sun}</small>
                <span>{getRashiName(chart.planets.sun.signIndex, lang)}</span>
              </div>
            )}
          </div>
          <div className="fr-card">
            {full.lagna && (
              <>
                <h3 className="fr-h3">{u.lagna}</h3>
                <Paras text={full.lagna} />
              </>
            )}
            <h3 className="fr-h3">{u.moon}</h3>
            <Paras text={full.moon} />
            <h3 className="fr-h3">{u.nak}</h3>
            <Paras text={full.nakshatra} />
          </div>

          {elements && (
            <>
              <h3 className="fr-sub">{u.elements}</h3>
              <div className="fr-card fr-donut">
                <Donut data={elements} />
                <div>
                  <div className="fr-legend fr-legend-left">
                    {elements.map((e) => (
                      <span key={e.key}>
                        <i style={{ background: e.color }} />
                        {e.label} {e.pct}%
                      </span>
                    ))}
                  </div>
                  <Paras text={full.elements} />
                </div>
              </div>
            </>
          )}

          {star && (
            <>
              <h3 className="fr-sub">{u.star}</h3>
              <div className="fr-card fr-star">
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <circle cx="50" cy="50" r="46" fill="rgba(246,215,122,.08)" stroke="#d9a63a" />
                  {Array.from({ length: 8 }, (_, i) => (
                    <path key={i} d="M50 14 L54 42 L50 50 L46 42 Z" fill="#f6d77a" opacity=".85" transform={`rotate(${i * 45} 50 50)`} />
                  ))}
                  <circle cx="50" cy="50" r="9" fill="#16070a" stroke="#f6d77a" strokeWidth="2" />
                  <text x="50" y="54" textAnchor="middle" fontSize="11" fill="#f6d77a" fontFamily="Rozha One, serif">
                    {star.index + 1}
                  </text>
                </svg>
                <div>
                  <div className="fr-star-name">{star.name}</div>
                  <div className="fr-small">
                    {star.trait} · {u.pada} {star.pada}
                  </div>
                  <dl>
                    <dt>{u.symbol}</dt>
                    <dd>{star.symbol}</dd>
                    <dt>{u.deity}</dt>
                    <dd>{star.deity}</dd>
                    <dt>{u.ruler}</dt>
                    <dd>{star.ruler}</dd>
                    <dt>{u.animal}</dt>
                    <dd>{star.animal}</dd>
                    <dt>{u.gana}</dt>
                    <dd>{star.gana}</dd>
                  </dl>
                </div>
              </div>
              <Paras text={full.starNote} />
            </>
          )}
        </section>
      )}

      {/* planets */}
      {chart && (
        <section id="fr-planets">
          {eyebrow(lang === "hi" ? "नवग्रह" : "Navagraha")}
          <h2>{u.planets}</h2>
          <p className="fr-lede">{u.planets_lede}</p>
          <div className="fr-grid2">
            {PLANET_ORDER.filter((k) => chart.planets?.[k]).map((k) => {
              const p = chart.planets[k];
              const st = planetStrength(k, p.signIndex);
              return (
                <div key={k} className="fr-planet">
                  <div className="fr-glyph">{PLANET_GLYPH[k]}</div>
                  <h3>{PLANET_NAMES[k][lang]}</h3>
                  <div className="fr-where">
                    {getRashiName(p.signIndex, lang)}
                    {p.house ? ` · ${p.house} ${u.house}` : ""}
                  </div>
                  <div className="fr-strength">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <i key={i} className={i <= st.level ? "on" : ""} />
                    ))}
                    <b>{st[lang]}</b>
                  </div>
                  <p>{planetText[k]}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* dasha */}
      {dasha && (
        <section id="fr-dasha">
          {eyebrow(lang === "hi" ? "विंशोत्तरी दशा" : "Vimshottari Dasha")}
          <h2>{u.dasha}</h2>
          <p className="fr-lede">{u.dasha_lede}</p>
          <div className="fr-dasha">
            <DashaBar
              items={dasha.periods}
              now={dasha.now}
              hereLabel={u.here}
              colorOf={(p) => DASHA_COLORS[p.lord]}
              labelOf={(p) => (p.end - p.start > 5 * 365 * 864e5 ? PLANET_NAMES[p.lord][lang] : PLANET_ABBR[p.lord][lang])}
            />
          </div>
          <div className="fr-card fr-nowcard">
            <div>
              <div className="fr-big">{PLANET_NAMES[dasha.current.lord][lang]}</div>
              <div className="fr-small">
                {fmtMonthYear(dasha.current.start, lang)} – {fmtMonthYear(dasha.current.end, lang)}
              </div>
            </div>
            <div>
              <Paras text={full.dashaNow} />
            </div>
          </div>
          <p className="fr-small" style={{ margin: "14px 0 6px" }}>
            {u.inside_period}
          </p>
          <DashaBar
            items={dasha.subs}
            now={dasha.now}
            height={34}
            colorOf={(p) => (dasha.currentSub && p.lord === dasha.currentSub.lord ? "#f6d77a" : "rgba(242,196,207,.5)")}
            labelOf={(p) => PLANET_ABBR[p.lord][lang]}
          />
          {full.dashaNext && (
            <div className="fr-tip">
              <strong>{u.next}</strong>
              <Paras text={full.dashaNext} />
            </div>
          )}
        </section>
      )}

      {/* life areas */}
      {areas.map((a) => (
        <section key={a.id} id={`fr-${a.id}`} className="fr-area">
          {eyebrow(u.areas[a.id])}
          <h2>
            <span className="fr-ico">
              <svg viewBox="0 0 24 24">{AREA_ICONS[a.id]}</svg>
            </span>
            {u.areas[a.id]}
          </h2>
          <Paras text={a.body} />
          {a.id === "career" && full.careerFields?.length > 0 && (
            <div className="fr-card">
              <p className="fr-cardt">{u.fields}</p>
              <div className="fr-chips">
                {full.careerFields.map((f, i) => (
                  <span key={i}>{f}</span>
                ))}
              </div>
            </div>
          )}
          {a.id === "love" && d9 && (
            <div className="fr-card">
              <p className="fr-cardt">
                {u.d9} <span className="fr-small">· {u.d9_sub}</span>
              </p>
              <KundliSvg baseSign={d9.ascSign} planetsByHouse={d9.houses} lang={lang} max={260} />
              <Paras text={full.d9} />
            </div>
          )}
          {a.quote && <div className="fr-quote">“{a.quote}”</div>}
          {a.tips?.length > 0 && (
            <div className="fr-tip">
              <strong>{u.try_week}</strong>
              <ol>
                {a.tips.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ol>
            </div>
          )}
        </section>
      ))}

      {/* years */}
      <section id="fr-years">
        {eyebrow(lang === "hi" ? "आगे का सफ़र" : "The road ahead")}
        <h2>{u.years}</h2>
        <p className="fr-lede">{u.years_lede}</p>
        {full.months2027?.length > 0 && (
          <>
            <h3 className="fr-sub">
              {fy} {u.year_glance}
            </h3>
            <div className="fr-card">
              <MomentumGraph months={full.months2027} />
              <p className="fr-small" style={{ margin: "8px 0 0" }}>
                {u.graph_note}
              </p>
            </div>
          </>
        )}
        <div className="fr-timeline">
          {(full.years || []).map((y) => (
            <div key={y.year} className="fr-year">
              <h3>{y.year}</h3>
              <div className="fr-theme">{y.theme}</div>
              <Paras text={y.text} />
            </div>
          ))}
        </div>
      </section>

      <section className="fr-closing">
        <svg className="fr-orn" viewBox="0 0 140 20" aria-hidden="true">
          <g stroke="#d9a63a" fill="none">
            <line x1="0" y1="10" x2="55" y2="10" />
            <line x1="85" y1="10" x2="140" y2="10" />
            <path d="M70 2 L78 10 L70 18 L62 10 Z" fill="#f6d77a" />
          </g>
        </svg>
        <h2>
          {u.last}, {first}
        </h2>
        <Paras text={full.closing} />
        <div className="fr-sign">— Palmara</div>
        <p className="fr-note">{u.method}</p>
      </section>

      <div className="fr-actionbar">
        {onDownloadPdf && (
          <button className="fr-ghost" onClick={onDownloadPdf} disabled={downloading}>
            {downloading ? "…" : u.download}
          </button>
        )}
        <button className="fr-gold" onClick={shareCard}>
          {u.share}
        </button>
      </div>
    </div>
  );
}
