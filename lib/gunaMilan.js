// Ashtakoota Guna Milan: the traditional 36-point match from the bride's
// and groom's Moon sign (rashi) and Moon nakshatra. Fully deterministic.
// Classical texts differ slightly on some tables (Vashya, Yoni), so other
// calculators can differ by a point or two; we say so on the page.
//
// Inputs are computed charts (lib/vedicChart.js): moonSignIndex 0-11,
// nakshatra.index 0-26, planets.moon.degreeInSign.

const SIGN_LORD = ["mars", "venus", "mercury", "moon", "sun", "mercury", "venus", "mars", "jupiter", "saturn", "saturn", "jupiter"];

// Varna rank by sign: 4 Brahmin, 3 Kshatriya, 2 Vaishya, 1 Shudra
const VARNA = [3, 2, 1, 4, 3, 2, 1, 4, 3, 2, 1, 4];

// Vashya group: 0 Chatushpad, 1 Manav, 2 Jalchar, 3 Vanchar, 4 Keet
function vashya(sign, deg) {
  switch (sign) {
    case 0: case 1: return 0;
    case 2: case 5: case 6: case 10: return 1;
    case 3: case 11: return 2;
    case 4: return 3;
    case 7: return 4;
    case 8: return deg < 15 ? 1 : 0; // Sagittarius: human first half, horse second
    case 9: return deg < 15 ? 0 : 2; // Capricorn: goat first half, crocodile second
    default: return 1;
  }
}
const VASHYA_SCORE = [
  [2, 1, 1, 0.5, 1],
  [1, 2, 0.5, 0, 1],
  [1, 0.5, 2, 1, 1],
  [0.5, 0, 1, 2, 0],
  [1, 1, 1, 0, 2],
];

const YONI = ["horse", "elephant", "sheep", "serpent", "serpent", "dog", "cat", "sheep", "cat", "rat", "rat", "cow", "buffalo", "tiger", "buffalo", "tiger", "deer", "deer", "dog", "monkey", "mongoose", "monkey", "lion", "horse", "lion", "cow", "elephant"];
const YONI_ENEMY = { horse: "buffalo", buffalo: "horse", elephant: "lion", lion: "elephant", sheep: "monkey", monkey: "sheep", serpent: "mongoose", mongoose: "serpent", dog: "deer", deer: "dog", cat: "rat", rat: "cat", cow: "tiger", tiger: "cow" };

const FRIENDS = {
  sun: { f: ["moon", "mars", "jupiter"], e: ["venus", "saturn"] },
  moon: { f: ["sun", "mercury"], e: [] },
  mars: { f: ["sun", "moon", "jupiter"], e: ["mercury"] },
  mercury: { f: ["sun", "venus"], e: ["moon"] },
  jupiter: { f: ["sun", "moon", "mars"], e: ["mercury", "venus"] },
  venus: { f: ["mercury", "saturn"], e: ["sun", "moon"] },
  saturn: { f: ["mercury", "venus"], e: ["sun", "moon", "mars"] },
};
const rel = (a, b) => (FRIENDS[a].f.includes(b) ? "f" : FRIENDS[a].e.includes(b) ? "e" : "n");
function maitri(a, b) {
  if (a === b) return 5;
  const pair = [rel(a, b), rel(b, a)].sort().join("");
  return { ff: 5, fn: 4, nn: 3, ef: 1, en: 0.5, ee: 0 }[pair];
}

// Gana: 0 Deva, 1 Manushya, 2 Rakshasa
const GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0];
const GANA_SCORE = [
  [6, 6, 0],
  [5, 6, 0],
  [1, 0, 6],
];

// Nadi: 0 Adi, 1 Madhya, 2 Antya (repeats every 6 nakshatras as 0,1,2,2,1,0)
const nadi = (n) => [0, 1, 2, 2, 1, 0][n % 6];

const MAX = { varna: 1, vashya: 2, tara: 3, yoni: 4, maitri: 5, gana: 6, bhakoot: 7, nadi: 8 };

export const KOOTA_LABELS = {
  varna: { en: "Varna (work & ego)", hi: "वर्ण (स्वभाव)" },
  vashya: { en: "Vashya (attraction)", hi: "वश्य (आकर्षण)" },
  tara: { en: "Tara (fortune)", hi: "तारा (भाग्य)" },
  yoni: { en: "Yoni (intimacy)", hi: "योनि (निकटता)" },
  maitri: { en: "Graha Maitri (mental bond)", hi: "ग्रह मैत्री (मानसिक मेल)" },
  gana: { en: "Gana (temperament)", hi: "गण (प्रकृति)" },
  bhakoot: { en: "Bhakoot (family & growth)", hi: "भकूट (परिवार और प्रगति)" },
  nadi: { en: "Nadi (health & lineage)", hi: "नाड़ी (स्वास्थ्य और वंश)" },
};

export function gunaMilan(groomChart, brideChart) {
  const g = groomChart, b = brideChart;
  if (g?.moonSignIndex == null || b?.moonSignIndex == null || !g?.nakshatra || !b?.nakshatra) return null;
  const gs = g.moonSignIndex, bs = b.moonSignIndex;
  const gn = g.nakshatra.index, bn = b.nakshatra.index;
  const gd = g.planets?.moon?.degreeInSign ?? 0, bd = b.planets?.moon?.degreeInSign ?? 0;

  const taraOk = (from, to) => ![3, 5, 7].includes((((to - from + 27) % 27) + 1) % 9);
  const dist = ((bs - gs + 12) % 12) + 1; // groom -> bride, 1..12

  const scores = {
    varna: VARNA[gs] >= VARNA[bs] ? 1 : 0,
    vashya: VASHYA_SCORE[vashya(gs, gd)][vashya(bs, bd)],
    tara: (taraOk(bn, gn) ? 1.5 : 0) + (taraOk(gn, bn) ? 1.5 : 0),
    yoni: YONI[gn] === YONI[bn] ? 4 : YONI_ENEMY[YONI[gn]] === YONI[bn] ? 0 : 2,
    maitri: maitri(SIGN_LORD[gs], SIGN_LORD[bs]),
    gana: GANA_SCORE[GANA[gn]][GANA[bn]],
    bhakoot: [2, 12, 6, 8, 5, 9].includes(dist) ? 0 : 7,
    nadi: nadi(gn) === nadi(bn) ? 0 : 8,
  };
  const total = Object.values(scores).reduce((s, x) => s + x, 0);
  const band = total >= 28 ? "excellent" : total >= 18 ? "good" : "low";
  return { scores, max: MAX, total, band, nadiDosha: scores.nadi === 0, bhakootDosha: scores.bhakoot === 0 };
}
