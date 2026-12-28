"use client";

// 9:16 Instagram Story cards for the birth-details-only products.
// Same look as the Palm Archetype card in FullReport. Nothing personal goes on
// a card beyond first names: no birth date, time or place.

import { nakshatraCard } from "@/lib/reportFacts";
import { getNakshatraInfo, getRashiName } from "@/lib/vedicKnowledge";
import { getLuckyCard } from "@/lib/lucky";
import { KOOTA_LABELS } from "@/lib/gunaMilan";

const W = 1080;
const H = 1920;

const T = {
  en: {
    star_eyebrow: "MY BIRTH STAR",
    moon_in: "Moon in",
    symbol: "Symbol",
    ruler: "Ruled by",
    lucky_colour: "Lucky colour",
    lucky_number: "Lucky number",
    star_q: "What's your birth star?",
    milan_eyebrow: "OUR KUNDLI MILAN",
    gunas: "gunas matched",
    excellent: "A very good match by tradition",
    good: "An acceptable match by tradition",
    low: "Some areas to work on together",
    milan_q: "How well do your charts match?",
  },
  hi: {
    star_eyebrow: "मेरा जन्म नक्षत्र",
    moon_in: "चंद्रमा",
    symbol: "प्रतीक",
    ruler: "स्वामी ग्रह",
    lucky_colour: "लकी रंग",
    lucky_number: "लकी नंबर",
    star_q: "आपका जन्म नक्षत्र कौन-सा है?",
    milan_eyebrow: "हमारा कुंडली मिलान",
    gunas: "गुण मिले",
    excellent: "परंपरा के अनुसार बहुत अच्छा मेल",
    good: "परंपरा के अनुसार ठीक मेल",
    low: "कुछ बातों पर साथ मिलकर काम करें",
    milan_q: "आपकी कुंडली कितनी मिलती है?",
  },
};

const SHORT_KOOTA = {
  varna: { en: "Varna", hi: "वर्ण" },
  vashya: { en: "Vashya", hi: "वश्य" },
  tara: { en: "Tara", hi: "तारा" },
  yoni: { en: "Yoni", hi: "योनि" },
  maitri: { en: "Maitri", hi: "मैत्री" },
  gana: { en: "Gana", hi: "गण" },
  bhakoot: { en: "Bhakoot", hi: "भकूट" },
  nadi: { en: "Nadi", hi: "नाड़ी" },
};

function serif(lang) {
  return lang === "hi" ? '"Mukta", sans-serif' : '"Rozha One", serif';
}

async function frame(lang, eyebrow, seedNum) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  try {
    await document.fonts.ready;
  } catch {}
  const bg = g.createRadialGradient(W / 2, 640, 40, W / 2, 900, 1300);
  bg.addColorStop(0, "#5a1220");
  bg.addColorStop(0.55, "#2a0a10");
  bg.addColorStop(1, "#120507");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  let seed = (seedNum || 7) * 9301;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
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
  g.fillText(eyebrow, W / 2, 252);
  return { c, g };
}

function footer(g, lang, question) {
  g.strokeStyle = "rgba(246,215,122,.35)";
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(W / 2 - 160, 1640);
  g.lineTo(W / 2 + 160, 1640);
  g.stroke();
  g.fillStyle = "#fbf1dc";
  g.font = `${lang === "hi" ? "700 46px" : "48px"} ${serif(lang)}`;
  g.fillText(question, W / 2, 1730);
  g.fillStyle = "#f6d77a";
  g.font = '700 40px "Mukta", sans-serif';
  g.fillText("palmara.in", W / 2, 1795);
}

function wrap(g, text, maxW, maxLines) {
  const words = String(text || "").split(" ");
  const out = [];
  let line = "";
  for (const w of words) {
    if (g.measureText(line + " " + w).width > maxW && line) {
      out.push(line);
      line = w;
    } else line = line ? line + " " + w : w;
  }
  if (line) out.push(line);
  return out.slice(0, maxLines);
}

function box(g, x, y, k, v, hex) {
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
  g.fillStyle = "#f6d77a";
  if (hex) {
    g.save();
    g.fillStyle = hex;
    g.beginPath();
    g.arc(x - tw / 2 - 26, y + 25, 15, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.fillText(v, x + 16, y + 40);
  } else g.fillText(v, x, y + 40);
}

async function share(c, name) {
  const blob = await new Promise((r) => c.toBlob(r, "image/png"));
  const file = new File([blob], name, { type: "image/png" });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text: "palmara.in" });
      return;
    } catch {}
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
}

// Birth star card: nakshatra as the title, from the buyer's own chart.
export async function shareStarCard({ chart, lang: rawLang = "en" }) {
  const lang = rawLang === "hi" ? "hi" : "en";
  const t = T[lang];
  const star = nakshatraCard(chart, lang);
  if (!star) return;
  const info = getNakshatraInfo(star.index, lang);
  const lucky = getLuckyCard(chart);
  const { c, g } = await frame(lang, t.star_eyebrow, star.index + 3);
  // star emblem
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
  // 27 ticks, the buyer's nakshatra highlighted
  for (let i = 0; i < 27; i++) {
    const a = (i / 27) * Math.PI * 2 - Math.PI / 2;
    const on = i === star.index;
    g.lineWidth = on ? 6 : 1.5;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * 172, cy + Math.sin(a) * 172);
    g.lineTo(cx + Math.cos(a) * (on ? 205 : 186), cy + Math.sin(a) * (on ? 205 : 186));
    g.stroke();
  }
  // eight-point star
  g.fillStyle = "#f6d77a";
  g.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? 30 : 82;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.closePath();
  g.fill();
  // title
  g.fillStyle = "#cdb991";
  g.font = '600 34px "Mukta", sans-serif';
  const moon = chart?.moonSignIndex != null ? getRashiName(chart.moonSignIndex, lang) : "";
  g.fillText(moon ? (lang === "hi" ? `${t.moon_in} ${moon} में` : `${t.moon_in} ${moon}`) : "", W / 2, 730);
  g.fillStyle = "#fbf1dc";
  let size = lang === "hi" ? 120 : 128;
  g.font = `${lang === "hi" ? "700 " : ""}${size}px ${serif(lang)}`;
  while (g.measureText(star.name).width > W - 200 && size > 70) g.font = `${lang === "hi" ? "700 " : ""}${(size -= 4)}px ${serif(lang)}`;
  g.fillText(star.name, W / 2, 855);
  // trait
  g.fillStyle = "#f6d77a";
  g.font = '600 38px "Mukta", sans-serif';
  const trait = info?.trait ? info.trait.charAt(0).toUpperCase() + info.trait.slice(1) : "";
  wrap(g, trait, W - 220, 3).forEach((l, i) => g.fillText(l, W / 2, 935 + i * 52));
  box(g, W * 0.27, 1265, t.symbol, star.symbol || "—");
  box(g, W * 0.73, 1265, t.ruler, star.ruler || "—");
  box(g, W * 0.27, 1435, t.lucky_colour, lucky ? lucky.colour[lang] : "—", lucky?.hex);
  box(g, W * 0.73, 1435, t.lucky_number, lucky ? String(lucky.number) : "—");
  footer(g, lang, t.star_q);
  await share(c, "my-palmara-star.png");
}

// Kundli Milan card: guna score and the eight kootas.
export async function shareMilanCard({ guna, names = [], lang: rawLang = "en" }) {
  const lang = rawLang === "hi" ? "hi" : "en";
  const t = T[lang];
  if (!guna) return;
  const { c, g } = await frame(lang, t.milan_eyebrow, guna.total * 7 + 1);
  const first = names.map((n) => String(n || "").trim().split(/\s+/)[0]).filter(Boolean);
  if (first.length === 2) {
    g.fillStyle = "#fbf1dc";
    let size = 64;
    const s = `${first[0]}  +  ${first[1]}`;
    g.font = `${lang === "hi" ? "700 " : ""}${size}px ${serif(lang)}`;
    while (g.measureText(s).width > W - 200 && size > 36) g.font = `${lang === "hi" ? "700 " : ""}${(size -= 2)}px ${serif(lang)}`;
    g.fillText(s, W / 2, 370);
  }
  // score ring
  const cx = W / 2, cy = 610, R = 175;
  g.lineCap = "round";
  g.strokeStyle = "rgba(246,215,122,.15)";
  g.lineWidth = 22;
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = "#f6d77a";
  g.beginPath();
  g.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * guna.total) / 36);
  g.stroke();
  g.lineCap = "butt";
  const score = String(Math.round(guna.total * 10) / 10);
  g.font = '150px "Rozha One", serif';
  const sw = g.measureText(score).width;
  g.font = '50px "Rozha One", serif';
  const w2 = g.measureText("/36").width;
  const sx = cx - (sw + w2 + 6) / 2;
  g.textAlign = "left";
  g.fillStyle = "#fbf1dc";
  g.font = '150px "Rozha One", serif';
  g.fillText(score, sx, cy + 45);
  g.fillStyle = "#cdb991";
  g.font = '50px "Rozha One", serif';
  g.fillText("/36", sx + sw + 6, cy + 45);
  g.textAlign = "center";
  g.font = '600 30px "Mukta", sans-serif';
  g.fillText(t.gunas, cx, cy + 100);
  g.fillStyle = "#f6d77a";
  g.font = `${lang === "hi" ? "700 44px" : "46px"} ${serif(lang)}`;
  g.fillText(t[guna.band] || "", W / 2, 885);
  // koota bars
  const keys = Object.keys(guna.scores);
  keys.forEach((k, i) => {
    const y = 990 + i * 72;
    const v = guna.scores[k], max = guna.max[k];
    g.textAlign = "left";
    g.fillStyle = "#fbf1dc";
    g.font = '600 32px "Mukta", sans-serif';
    g.fillText((SHORT_KOOTA[k] || KOOTA_LABELS[k])?.[lang] || k, 130, y + 10);
    g.fillStyle = "rgba(255,255,255,.08)";
    g.beginPath();
    if (g.roundRect) g.roundRect(390, y - 8, 430, 16, 8);
    else g.rect(390, y - 8, 430, 16);
    g.fill();
    const grad = g.createLinearGradient(390, 0, 820, 0);
    grad.addColorStop(0, "#d9a63a");
    grad.addColorStop(1, "#f6d77a");
    g.fillStyle = grad;
    const w = Math.max(0, (v / max) * 430);
    if (w > 0) {
      g.beginPath();
      if (g.roundRect) g.roundRect(390, y - 8, w, 16, 8);
      else g.rect(390, y - 8, w, 16);
      g.fill();
    }
    g.textAlign = "right";
    g.fillStyle = "#f6d77a";
    g.font = '700 30px "Mukta", sans-serif';
    g.fillText(`${v}/${max}`, W - 130, y + 10);
  });
  g.textAlign = "center";
  footer(g, lang, t.milan_q);
  await share(c, "our-kundli-milan.png");
}
