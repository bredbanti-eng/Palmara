// Deterministic chart facts for the full report's visuals: element balance,
// planet strength, Vimshottari dasha timeline, nakshatra card, D9 houses.
// Pure functions, safe on server and client. Nothing here is AI-generated.
import { getRashiName, getNakshatraInfo, PLANET_NAMES } from "./vedicKnowledge";

const SIGN_LORD = ["mars", "venus", "mercury", "moon", "sun", "mercury", "venus", "mars", "jupiter", "saturn", "saturn", "jupiter"];
const EXALT = { sun: 0, moon: 1, mars: 9, mercury: 5, jupiter: 3, venus: 11, saturn: 6 };
const FRIENDS = {
  sun: { f: ["moon", "mars", "jupiter"], e: ["venus", "saturn"] },
  moon: { f: ["sun", "mercury"], e: [] },
  mars: { f: ["sun", "moon", "jupiter"], e: ["mercury"] },
  mercury: { f: ["sun", "venus"], e: ["moon"] },
  jupiter: { f: ["sun", "moon", "mars"], e: ["mercury", "venus"] },
  venus: { f: ["mercury", "saturn"], e: ["sun", "moon"] },
  saturn: { f: ["mercury", "venus"], e: ["sun", "moon", "mars"] },
};
export const PLANET_ORDER = ["sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn", "rahu", "ketu"];
export const PLANET_GLYPH = { sun: "☉", moon: "☾", mars: "♂", mercury: "☿", jupiter: "♃", venus: "♀", saturn: "♄", rahu: "☊", ketu: "☋" };

const STRENGTH_LABEL = {
  exalted: { level: 5, en: "Very strong · exalted", hi: "बहुत मज़बूत · उच्च का" },
  own: { level: 5, en: "Strong · own sign", hi: "मज़बूत · अपनी राशि" },
  friend: { level: 4, en: "Good · friend's sign", hi: "अच्छा · मित्र राशि" },
  neutral: { level: 3, en: "Neutral", hi: "सामान्य" },
  enemy: { level: 2, en: "Needs care · enemy's sign", hi: "ध्यान दें · शत्रु राशि" },
  debilitated: { level: 1, en: "Weak · debilitated", hi: "कमज़ोर · नीच का" },
  shadow: { level: 3, en: "Shadow planet", hi: "छाया ग्रह" },
};

export function planetStrength(key, signIndex) {
  let kind;
  if (key === "rahu" || key === "ketu") kind = "shadow";
  else if (EXALT[key] === signIndex) kind = "exalted";
  else if ((EXALT[key] + 6) % 12 === signIndex) kind = "debilitated";
  else {
    const lord = SIGN_LORD[signIndex];
    if (lord === key) kind = "own";
    else if (FRIENDS[key].f.includes(lord)) kind = "friend";
    else if (FRIENDS[key].e.includes(lord)) kind = "enemy";
    else kind = "neutral";
  }
  return { kind, ...STRENGTH_LABEL[kind] };
}

export const ELEMENTS = [
  { key: "fire", en: "Fire", hi: "अग्नि", color: "#e8733a" },
  { key: "earth", en: "Earth", hi: "पृथ्वी", color: "#9c7a45" },
  { key: "air", en: "Air", hi: "वायु", color: "#cdb991" },
  { key: "water", en: "Water", hi: "जल", color: "#5b8fd6" },
];

// Lagna (if known) + the 7 classical planets, by sign element.
export function elementBalance(chart) {
  const counts = { fire: [], earth: [], air: [], water: [] };
  const add = (label, sign) => counts[ELEMENTS[sign % 4].key].push(label);
  if (chart?.ascendantSignIndex != null) add("lagna", chart.ascendantSignIndex);
  for (const k of ["sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn"]) {
    const p = chart?.planets?.[k];
    if (p) add(k, p.signIndex);
  }
  const total = Object.values(counts).reduce((s, a) => s + a.length, 0) || 1;
  return ELEMENTS.map((e) => ({ ...e, members: counts[e.key], pct: Math.round((counts[e.key].length / total) * 100) }));
}

// ---------- Vimshottari dasha ----------
const DASHA_SEQ = ["ketu", "venus", "sun", "moon", "mars", "rahu", "jupiter", "saturn", "mercury"];
const DASHA_YEARS = { ketu: 7, venus: 20, sun: 6, moon: 10, mars: 7, rahu: 18, jupiter: 16, saturn: 19, mercury: 17 };
const YEAR_MS = 365.25 * 24 * 3600 * 1000;

function birthDate(dob, birthTime) {
  const [y, m, d] = (dob || "").split("-").map(Number);
  let h = 12, min = 0;
  const t = /^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i.exec((birthTime || "").trim());
  if (t) {
    h = parseInt(t[1], 10) % (t[3] ? 12 : 24);
    if (t[3] && /PM/i.test(t[3])) h += 12;
    min = parseInt(t[2], 10);
  }
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1, h, min) - 5.5 * 3600 * 1000); // IST
}

export function moonLongitude(chart) {
  if (chart?.moonLongitude != null) return chart.moonLongitude;
  const m = chart?.planets?.moon;
  return m ? m.signIndex * 30 + m.degreeInSign : null;
}

export function dashaTimeline(chart, dob, birthTime, now = new Date()) {
  const lon = moonLongitude(chart);
  if (lon == null || !dob) return null;
  const nakLen = 360 / 27;
  const nak = Math.floor(lon / nakLen);
  const frac = (lon - nak * nakLen) / nakLen;
  let idx = nak % 9;
  const start = birthDate(dob, birthTime);
  let t = start.getTime() - frac * DASHA_YEARS[DASHA_SEQ[idx]] * YEAR_MS; // virtual start of first dasha
  const periods = [];
  for (let i = 0; i < 9; i++) {
    const lord = DASHA_SEQ[(idx + i) % 9];
    const end = t + DASHA_YEARS[lord] * YEAR_MS;
    periods.push({ lord, start: new Date(Math.max(t, start.getTime())), end: new Date(end), years: DASHA_YEARS[lord] });
    t = end;
  }
  const cur = periods.find((p) => now >= p.start && now < p.end) || periods[0];
  // antardashas of current mahadasha
  const ci = DASHA_SEQ.indexOf(cur.lord);
  const subs = [];
  let s = cur.end.getTime() - cur.years * YEAR_MS;
  for (let i = 0; i < 9; i++) {
    const lord = DASHA_SEQ[(ci + i) % 9];
    const len = (cur.years * DASHA_YEARS[lord]) / 120;
    subs.push({ lord, start: new Date(s), end: new Date(s + len * YEAR_MS) });
    s += len * YEAR_MS;
  }
  const curSub = subs.find((p) => now >= p.start && now < p.end) || null;
  const next = periods[periods.indexOf(cur) + 1] || null;
  // show from birth to ~60 years
  const shown = periods.filter((p) => p.start.getTime() < start.getTime() + 62 * YEAR_MS);
  return { birth: start, periods: shown, current: cur, subs, currentSub: curSub, next, now };
}

// ---------- D9 ----------
export function d9Houses(chart) {
  if (chart?.navamsaAscendantSignIndex == null) return null;
  const asc = chart.navamsaAscendantSignIndex;
  const houses = {};
  for (const k of PLANET_ORDER) {
    const p = chart.planets?.[k];
    if (!p || p.navamsaSignIndex == null) continue;
    const h = ((p.navamsaSignIndex - asc + 12) % 12) + 1;
    (houses[h] = houses[h] || []).push(k);
  }
  return { ascSign: asc, houses };
}

// ---------- Nakshatra card ----------
const NAK = [
  ["Horse's head", "घोड़े का सिर", "Ashwini Kumaras", "अश्विनी कुमार"],
  ["Yoni (womb)", "योनि", "Yama", "यम"],
  ["Razor / flame", "छुरा / ज्वाला", "Agni", "अग्नि देव"],
  ["Ox cart", "बैलगाड़ी", "Brahma (Prajapati)", "ब्रह्मा"],
  ["Deer's head", "हिरण का सिर", "Soma", "सोम"],
  ["Teardrop", "आँसू की बूँद", "Rudra", "रुद्र"],
  ["Bow and quiver", "धनुष और तरकश", "Aditi", "अदिति"],
  ["Cow's udder / flower", "गाय का थन / फूल", "Brihaspati", "बृहस्पति"],
  ["Coiled serpent", "कुंडली मारे सर्प", "Nagas", "नाग देवता"],
  ["Royal throne", "राजसिंहासन", "Pitris (ancestors)", "पितर"],
  ["Front legs of a bed", "पलंग के आगे के पाए", "Bhaga", "भग"],
  ["Back legs of a bed", "पलंग के पीछे के पाए", "Aryaman", "अर्यमा"],
  ["Hand", "हाथ", "Savitar", "सविता"],
  ["Bright jewel", "चमकता रत्न", "Vishvakarma", "विश्वकर्मा"],
  ["Sprout in the wind", "हवा में कोंपल", "Vayu", "वायु देव"],
  ["Triumphal arch", "तोरण द्वार", "Indra-Agni", "इंद्र-अग्नि"],
  ["Lotus", "कमल", "Mitra", "मित्र"],
  ["Earring / umbrella", "कुंडल / छत्र", "Indra", "इंद्र"],
  ["Bunch of roots", "जड़ों का गुच्छा", "Nirriti", "निर्ऋति"],
  ["Fan / winnowing basket", "पंखा / सूप", "Apas (waters)", "आपः (जल)"],
  ["Elephant tusk", "हाथी दाँत", "Vishvedevas", "विश्वेदेव"],
  ["Ear", "कान", "Vishnu", "विष्णु"],
  ["Drum", "ढोल", "Vasus", "अष्ट वसु"],
  ["Empty circle", "खाली वृत्त", "Varuna", "वरुण"],
  ["Sword / front of a cot", "तलवार", "Aja Ekapada", "अज एकपाद"],
  ["Twins / back of a cot", "जुड़वाँ", "Ahir Budhnya", "अहिर्बुध्न्य"],
  ["Fish", "मछली", "Pushan", "पूषा"],
];
const YONI = ["horse", "elephant", "sheep", "serpent", "serpent", "dog", "cat", "sheep", "cat", "rat", "rat", "cow", "buffalo", "tiger", "buffalo", "tiger", "deer", "deer", "dog", "monkey", "mongoose", "monkey", "lion", "horse", "lion", "cow", "elephant"];
const ANIMAL_HI = { horse: "घोड़ा", elephant: "हाथी", sheep: "भेड़", serpent: "सर्प", dog: "कुत्ता", cat: "बिल्ली", rat: "चूहा", cow: "गाय", buffalo: "भैंस", tiger: "बाघ", deer: "हिरण", monkey: "बंदर", mongoose: "नेवला", lion: "सिंह" };
const GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0];
const GANA_NAME = [
  { en: "Deva (gentle)", hi: "देव (सौम्य)" },
  { en: "Manushya (human)", hi: "मनुष्य" },
  { en: "Rakshasa (fierce)", hi: "राक्षस (तीव्र)" },
];

export function nakshatraCard(chart, lang = "en") {
  const n = chart?.nakshatra;
  if (!n) return null;
  const info = getNakshatraInfo(n.index, lang);
  const row = NAK[n.index];
  const lord = DASHA_SEQ[n.index % 9];
  const animal = YONI[n.index];
  return {
    index: n.index,
    pada: n.pada,
    name: info?.name,
    trait: info?.trait,
    symbol: lang === "hi" ? row[1] : row[0],
    deity: lang === "hi" ? row[3] : row[2],
    ruler: PLANET_NAMES[lord][lang],
    animal: lang === "hi" ? ANIMAL_HI[animal] : animal[0].toUpperCase() + animal.slice(1),
    gana: GANA_NAME[GANA[n.index]][lang],
  };
}

export function fmtMonthYear(d, lang = "en") {
  return d.toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { month: "short", year: "numeric" });
}

// Plain-text summary of all the above, for the AI prompt.
export function factsForPrompt(report) {
  const c = report.chart;
  const lines = [];
  const el = elementBalance(c);
  lines.push("Element balance (Lagna + 7 planets): " + el.map((e) => `${e.en} ${e.members.length} (${e.members.join(", ") || "none"})`).join("; "));
  lines.push(
    "Planet strength by traditional sign rules: " +
      PLANET_ORDER.filter((k) => c?.planets?.[k]).map((k) => `${PLANET_NAMES[k].en} ${planetStrength(k, c.planets[k].signIndex).en}`).join("; ")
  );
  const d = dashaTimeline(c, report.dob, report.birth_time);
  if (d) {
    lines.push(
      `Vimshottari dasha: now in ${PLANET_NAMES[d.current.lord].en} Mahadasha (${fmtMonthYear(d.current.start)} – ${fmtMonthYear(d.current.end)})` +
        (d.currentSub ? `, sub-period ${PLANET_NAMES[d.current.lord].en}–${PLANET_NAMES[d.currentSub.lord].en} (${fmtMonthYear(d.currentSub.start)} – ${fmtMonthYear(d.currentSub.end)})` : "") +
        (d.next ? `. Next: ${PLANET_NAMES[d.next.lord].en} Mahadasha from ${fmtMonthYear(d.next.start)} for ${d.next.years} years.` : "")
    );
  }
  const nk = nakshatraCard(c, "en");
  if (nk) lines.push(`Birth star: ${nk.name} pada ${nk.pada}; symbol ${nk.symbol}; deity ${nk.deity}; ruled by ${nk.ruler}; gana ${nk.gana}.`);
  const d9 = d9Houses(c);
  if (d9) {
    lines.push(
      `Navamsa (D9) Lagna ${getRashiName(d9.ascSign, "en")}; D9 placements: ` +
        PLANET_ORDER.filter((k) => c.planets?.[k]?.navamsaSignIndex != null)
          .map((k) => `${PLANET_NAMES[k].en} in ${getRashiName(c.planets[k].navamsaSignIndex, "en")}${planetStrength(k, c.planets[k].navamsaSignIndex).kind === "exalted" ? " (exalted)" : ""}`)
          .join(", ")
    );
  }
  return lines.join("\n");
}
