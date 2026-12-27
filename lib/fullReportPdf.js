// New-format PDFs in the site's maroon + gold theme: the full paid report,
// the paid extras (deep-dives, forecast, Milan, question) and the
// printable Kundli. English text is drawn by jsPDF (justified); Hindi is
// shaped by the browser on a canvas and embedded as images, because jsPDF
// can't shape Devanagari (see lib/hindiPdfText.js).
import { jsPDF } from "jspdf";
import { HOUSE_SHAPES, signIndexForHouse } from "./kundliChartGeometry";
import { loadHindiCanvasFont, PT_TO_PX } from "./hindiPdfText";
import { getRashiName, PLANET_NAMES, PLANET_ABBR } from "./vedicKnowledge";
import { getLuckyCard } from "./lucky";
import { buildPalmSnapshot } from "./palmSnapshot";
import { palmLinePaths } from "./palmLines";
import { FR_UI } from "../app/components/FullReport";
import { PLANET_ORDER, planetStrength, elementBalance, dashaTimeline, d9Houses, nakshatraCard, fmtMonthYear } from "./reportFacts";

const BG = [22, 7, 9];
const PANEL = [36, 14, 17];
const GOLD = [246, 215, 122];
const GOLD2 = [217, 166, 58];
const CREAM = [251, 241, 220];
const MUTED = [205, 185, 145];
const LINEC = [92, 66, 36];
const M = 48;
const HFONT = "Noto Sans Devanagari PDF";
const LINE_COLORS = { heart: [255, 143, 163], head: [127, 209, 255], life: [246, 215, 122], fate: [184, 242, 138] };
const DASHA_COLORS = { mercury: [127, 209, 255], ketu: [185, 167, 216], venus: [242, 196, 207], sun: [246, 176, 74], moon: [233, 230, 223], mars: [232, 115, 90], rahu: [143, 163, 184], jupiter: [246, 215, 122], saturn: [111, 134, 199] };
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgbStr = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;

// English: jsPDF's built-in fonts are WinAnsi only.
function clean(t) {
  return String(t || "")
    .replace(/₹\s?/g, "Rs. ")
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, "")
    .replace(/\u00a0/g, " ");
}

async function createWriter(lang) {
  const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const CW = W - M * 2;
  const hi = lang === "hi";
  if (hi) await loadHindiCanvasFont();
  const ctx = document.createElement("canvas").getContext("2d");
  const st = { y: M };

  function paintBg() {
    doc.setFillColor(...BG);
    doc.rect(0, 0, W, H, "F");
    doc.setDrawColor(...LINEC);
    doc.setLineWidth(0.6);
    doc.roundedRect(18, 18, W - 36, H - 36, 10, 10, "S");
  }
  paintBg();

  function newPage() {
    doc.addPage();
    paintBg();
    doc.setFont("times", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...GOLD2);
    doc.text("Palmara", M, 40);
    st.y = 70;
  }
  function ensure(h) {
    if (st.y + h > H - 50) newPage();
  }

  const hSpec = (pt, weight) => `${weight === "bold" ? 700 : 400} ${pt * PT_TO_PX}px "${HFONT}"`;
  function hindiImage(text, pt, weight, color, targetWidthPt) {
    const S = 3;
    ctx.font = hSpec(pt, weight);
    const words = text.split(/\s+/).filter(Boolean);
    const widths = words.map((w) => ctx.measureText(w).width);
    const space = ctx.measureText(" ").width;
    const natural = widths.reduce((a, b) => a + b, 0) + space * (words.length - 1);
    const target = targetWidthPt ? targetWidthPt * PT_TO_PX : natural;
    const gap = words.length > 1 && targetWidthPt ? (target - widths.reduce((a, b) => a + b, 0)) / (words.length - 1) : space;
    const m = ctx.measureText(text);
    const asc = Math.ceil(m.actualBoundingBoxAscent || pt * PT_TO_PX * 0.95);
    const desc = Math.ceil(m.actualBoundingBoxDescent || pt * PT_TO_PX * 0.35);
    const wpx = Math.ceil(targetWidthPt ? target : natural) + 2;
    const hpx = asc + desc + 3;
    const c = document.createElement("canvas");
    c.width = wpx * S;
    c.height = hpx * S;
    const g = c.getContext("2d");
    g.scale(S, S);
    g.font = hSpec(pt, weight);
    g.fillStyle = rgbStr(color);
    let x = 0;
    words.forEach((w, i) => {
      g.fillText(w, x, asc);
      x += widths[i] + gap;
    });
    return { url: c.toDataURL("image/png"), w: wpx / PT_TO_PX, h: hpx / PT_TO_PX, asc: asc / PT_TO_PX };
  }

  // one line of text at baseline y
  function text(t, x, y, { size = 11, color = CREAM, weight = "normal", align = "left", font = "helvetica", justifyWidth } = {}) {
    if (!t) return;
    if (hi) {
      const img = hindiImage(String(t), size, weight, color, justifyWidth);
      let dx = x;
      if (align === "center") dx = x - img.w / 2;
      else if (align === "right") dx = x - img.w;
      doc.addImage(img.url, "PNG", dx, y - img.asc, img.w, img.h, undefined, "FAST");
      return;
    }
    doc.setFont(font, weight);
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const s = clean(t);
    if (justifyWidth) {
      const words = s.split(/\s+/).filter(Boolean);
      const ww = words.map((w) => doc.getTextWidth(w));
      const gap = words.length > 1 ? (justifyWidth - ww.reduce((a, b) => a + b, 0)) / (words.length - 1) : 0;
      let cx = x;
      words.forEach((w, i) => {
        doc.text(w, cx, y);
        cx += ww[i] + gap;
      });
      return;
    }
    doc.text(s, x, y, { align });
  }

  function wrap(t, width, { size = 11, weight = "normal", font = "helvetica" } = {}) {
    if (!t) return [];
    if (hi) {
      ctx.font = hSpec(size, weight);
      const words = String(t).trim().split(/\s+/).filter(Boolean);
      const lines = [];
      let cur = "";
      for (const w of words) {
        const trial = cur ? `${cur} ${w}` : w;
        if (ctx.measureText(trial).width <= width * PT_TO_PX || !cur) cur = trial;
        else {
          lines.push(cur);
          cur = w;
        }
      }
      if (cur) lines.push(cur);
      return lines;
    }
    doc.setFont(font, weight);
    doc.setFontSize(size);
    return doc.splitTextToSize(clean(t), width);
  }

  // paragraphs (blank-line separated), justified
  function paras(t, { x = M, width = CW, size = 11, color = CREAM, lh = 16.5, gapAfter = 8, justify = true, weight = "normal", align = "left" } = {}) {
    String(t || "")
      .split(/\n\s*\n/)
      .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
      .filter(Boolean)
      .forEach((p) => {
        const lines = wrap(p, width, { size, weight });
        lines.forEach((ln, i) => {
          ensure(lh);
          const last = i === lines.length - 1;
          const ax = align === "center" ? x + width / 2 : x;
          text(ln, ax, st.y, { size, color, weight, align, justifyWidth: justify && !last && align === "left" ? width : undefined });
          st.y += lh;
        });
        st.y += gapAfter;
      });
  }

  function eyebrow(t) {
    ensure(60);
    text(String(t).toUpperCase(), M, st.y, { size: 9, color: GOLD2, weight: "bold" });
    doc.setDrawColor(...LINEC);
    doc.setLineWidth(0.6);
    const tw = hi ? 140 : doc.getTextWidth(clean(String(t).toUpperCase())) + 10;
    doc.line(M + tw, st.y - 3, W - M, st.y - 3);
    st.y += 24;
  }
  function h2(t) {
    ensure(40);
    text(t, M, st.y, { size: 22, color: CREAM, font: "times", weight: "bold" });
    st.y += 26;
  }
  function h3(t, color = GOLD) {
    ensure(30);
    text(t, M, st.y, { size: 14, color, font: "times", weight: "bold" });
    st.y += 18;
  }
  function quote(t) {
    if (!t) return;
    const lines = wrap(`"${t}"`, CW - 40, { size: 15, weight: "bold", font: "times" });
    ensure(lines.length * 21 + 34);
    doc.setDrawColor(...LINEC);
    doc.line(M, st.y, W - M, st.y);
    st.y += 24;
    lines.forEach((l) => {
      text(l, W / 2, st.y, { size: 15, color: GOLD, font: "times", weight: "bold", align: "center" });
      st.y += 21;
    });
    st.y += 2;
    doc.line(M, st.y, W - M, st.y);
    st.y += 22;
  }
  function tipBox(title, items, isList = true) {
    const bodyW = CW - 30;
    const all = items.map((it, i) => wrap(isList ? `${i + 1}. ${it}` : it, bodyW, { size: 10.5 }));
    const h = 26 + all.reduce((s, l) => s + l.length * 15 + 4, 0) + 8;
    ensure(h + 10);
    doc.setFillColor(48, 30, 18);
    doc.rect(M, st.y - 4, CW, h, "F");
    doc.setFillColor(...GOLD);
    doc.rect(M, st.y - 4, 3, h, "F");
    text(String(title).toUpperCase(), M + 16, st.y + 12, { size: 8.5, color: GOLD, weight: "bold" });
    let yy = st.y + 30;
    all.forEach((lines) => {
      lines.forEach((l) => {
        text(l, M + 16, yy, { size: 10.5, color: CREAM });
        yy += 15;
      });
      yy += 4;
    });
    st.y += h + 14;
  }
  function card(h, fn) {
    ensure(h + 8);
    doc.setFillColor(...PANEL);
    doc.setDrawColor(...LINEC);
    doc.roundedRect(M, st.y, CW, h, 10, 10, "FD");
    const y0 = st.y;
    fn(y0);
    st.y = y0 + h + 14;
  }
  function kundli(baseSign, byHouse, size, cx) {
    ensure(size + 16);
    const ox = cx - size / 2, oy = st.y, sc = size / 300;
    const P = ([x, y]) => [ox + x * sc, oy + y * sc];
    doc.setDrawColor(...GOLD);
    doc.setLineWidth(1.4);
    doc.rect(ox, oy, size, size, "S");
    doc.setDrawColor(...GOLD2);
    doc.setLineWidth(0.9);
    doc.line(ox, oy, ox + size, oy + size);
    doc.line(ox + size, oy, ox, oy + size);
    doc.lines([[size / 2, size / 2], [-size / 2, size / 2], [-size / 2, -size / 2], [size / 2, -size / 2]], ox + size / 2, oy, [1, 1], "S", true);
    Object.entries(HOUSE_SHAPES).forEach(([h, s]) => {
      const [ax, ay] = P(s.anchor);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8 * (size / 300) * 1.25);
      doc.setTextColor(...MUTED);
      doc.text(String(signIndexForHouse(baseSign, Number(h)) + 1), ax, ay - 4 * sc * 1.4, { align: "center" });
      const list = byHouse[h];
      if (list?.length) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5 * (size / 300) * 1.25);
        doc.setTextColor(...GOLD);
        doc.text(list.map((k) => PLANET_ABBR[k].en).join(" "), ax, ay + 10 * sc * 1.3, { align: "center" });
      }
    });
    st.y += size + 16;
  }
  function footerAndNumbers() {
    const n = doc.internal.getNumberOfPages();
    for (let p = 1; p <= n; p++) {
      doc.setPage(p);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(...MUTED);
      if (p > 1) doc.text(`${p} / ${n}`, W - M, H - 30, { align: "right" });
      doc.text("palmara.in", M, H - 30);
    }
  }
  function cover({ kicker, name, born, badges }) {
    const g = 0;
    // soft maroon glow, built from stacked translucent circles
    for (let i = 0; i < 8; i++) {
      doc.setFillColor(22 + (8 - i) * 6, 7 + (8 - i) * 0.8, 9 + (8 - i) * 1.4);
      doc.circle(W / 2, 290, 250 - i * 26, "F");
    }
    doc.setDrawColor(...GOLD2);
    doc.setLineWidth(1);
    doc.roundedRect(30, 30, W - 60, H - 60, 14, 14, "S");
    // mandala
    doc.setDrawColor(120, 90, 40);
    doc.setLineWidth(0.5);
    [130, 104, 78, 48].forEach((r) => doc.circle(W / 2, 290, r, "S"));
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      doc.line(W / 2 + Math.cos(a) * 48, 290 + Math.sin(a) * 48, W / 2 + Math.cos(a) * 130, 290 + Math.sin(a) * 130);
    }
    doc.setFont("times", "bold");
    doc.setFontSize(30);
    doc.setTextColor(...GOLD);
    doc.text("Palmara", W / 2, 130, { align: "center" });
    text(kicker, W / 2, 175, { size: 10, color: MUTED, align: "center" });
    text(name, W / 2, 478, { size: 34, color: CREAM, font: "times", weight: "bold", align: "center" });
    text(born, W / 2, 506, { size: 11, color: MUTED, align: "center" });
    const bw = 220, bh = 58, gx = 14;
    badges.forEach(([k, v], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = W / 2 - bw - gx / 2 + col * (bw + gx), y = 560 + row * (bh + 14);
      doc.setFillColor(30, 10, 12);
      doc.setDrawColor(...LINEC);
      doc.roundedRect(x, y, bw, bh, 10, 10, "FD");
      text(String(k).toUpperCase(), x + bw / 2, y + 20, { size: 8, color: MUTED, align: "center" });
      text(v, x + bw / 2, y + 44, { size: 16, color: GOLD, font: "times", weight: "bold", align: "center" });
    });
    return g;
  }

  return { doc, W, H, CW, hi, st, newPage, ensure, text, wrap, paras, eyebrow, h2, h3, quote, tipBox, card, kundli, footerAndNumbers, cover };
}

function loadImage(src) {
  return new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });
}

// ---------------- full report ----------------
async function buildFullDoc({ report, full, lang = "en", palmPhoto }) {
  const L = lang === "hi" ? "hi" : "en";
  const u = FR_UI[L];
  const w = await createWriter(L);
  const { doc, W, CW, st } = w;
  const chart = report.chart;
  const snapshot = buildPalmSnapshot(report.hand_shape, report.seed ?? 1, L);
  const star = chart ? nakshatraCard(chart, L) : null;
  const first = (report.name || "").split(" ")[0];

  const badges = [[u.hand, snapshot.handShape.label]];
  if (chart?.ascendantSignIndex != null) badges.push([u.lagna, getRashiName(chart.ascendantSignIndex, L)]);
  if (chart?.moonSignIndex != null) badges.push([u.moon, getRashiName(chart.moonSignIndex, L)]);
  if (star) badges.push([u.nak, `${star.name} · ${star.pada}`]);
  w.cover({
    kicker: u.kicker,
    name: report.name,
    born: `${u.born} ${report.dob}${report.birth_time && !report.birth_time_unknown ? ` · ${report.birth_time}` : ""} · ${report.birth_place}`,
    badges,
  });

  // glance
  w.newPage();
  w.eyebrow(u.glance);
  w.h2(u.glance);
  w.h3(u.gifts);
  (full.gifts || []).forEach((g) => w.paras(`•  ${g}`, { gapAfter: 2 }));
  st.y += 6;
  w.h3(u.watch);
  (full.watchOuts || []).forEach((g) => w.paras(`•  ${g}`, { gapAfter: 2 }));
  st.y += 8;
  const lucky = getLuckyCard(chart);
  if (lucky) {
    w.card(130, (y0) => {
      doc.setFillColor(...hex(lucky.hex));
      doc.setDrawColor(...GOLD);
      doc.setLineWidth(2);
      doc.circle(M + 60, y0 + 65, 40, "FD");
      doc.setFont("times", "bold");
      doc.setFontSize(34);
      doc.setTextColor(40, 10, 16);
      doc.text(String(lucky.number), M + 60, y0 + 77, { align: "center" });
      w.text(u.lucky, M + 120, y0 + 26, { size: 15, color: GOLD, font: "times", weight: "bold" });
      const rows = [
        [u.l_colour, lucky.colour[L]],
        [u.l_day, lucky.day[L]],
        [u.l_gem, lucky.gem[L]],
        [u.l_dir, lucky.direction[L]],
      ];
      rows.forEach(([k, v], i) => {
        w.text(k, M + 120, y0 + 50 + i * 17, { size: 10, color: MUTED });
        w.text(v, M + 210, y0 + 50 + i * 17, { size: 10.5, color: CREAM, weight: "bold" });
      });
      w.text(`${u.lucky_note} ${lucky.planet[L]}. ${u.lucky_note2}`, M + 120, y0 + 120, { size: 8, color: MUTED });
    });
  }
  w.quote(full.oneLine);

  // palm
  w.eyebrow(L === "hi" ? "सामुद्रिक शास्त्र" : "Samudrik Shastra");
  w.h2(u.palm);
  if (palmPhoto?.src && palmPhoto.landmarks) {
    try {
      const img = await loadImage(palmPhoto.src);
      const pw = 220, ph = (pw * palmPhoto.h) / palmPhoto.w;
      w.ensure(ph + 40);
      const x0 = W / 2 - pw / 2, y0 = st.y;
      doc.addImage(img, "JPEG", x0, y0, pw, ph, undefined, "FAST");
      const lines = palmLinePaths(palmPhoto.landmarks, palmPhoto.w, palmPhoto.h);
      const sc = pw / palmPhoto.w;
      Object.entries(lines).forEach(([k, l]) => {
        const n = l.d.match(/-?\d+(\.\d+)?/g).map(Number);
        const [ax, ay, cx, cy, bx, by] = n;
        doc.setDrawColor(...LINE_COLORS[k]);
        doc.setLineWidth(2.2);
        let px = ax, py = ay;
        for (let t = 0.05; t <= 1.001; t += 0.05) {
          const qx = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * cx + t * t * bx;
          const qy = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * cy + t * t * by;
          doc.line(x0 + px * sc, y0 + py * sc, x0 + qx * sc, y0 + qy * sc);
          px = qx;
          py = qy;
        }
      });
      st.y += ph + 14;
      const legend = ["heart", "head", "life", "fate"];
      legend.forEach((k, i) => {
        const lx = M + 30 + i * ((CW - 60) / 4);
        doc.setFillColor(...LINE_COLORS[k]);
        doc.circle(lx, st.y - 3, 4, "F");
        w.text(u.line[k], lx + 8, st.y, { size: 9, color: MUTED });
      });
      st.y += 14;
      w.text(u.palm_cap, W / 2, st.y, { size: 8, color: MUTED, align: "center" });
      st.y += 22;
    } catch {}
  }
  w.h3(snapshot.handShape.label);
  w.paras(full.handIntro);
  ["heart", "head", "life", "fate"].forEach((k) => {
    if (!full[k]) return;
    w.ensure(60);
    const y0 = st.y;
    w.text(u.line[k].toUpperCase(), M + 14, st.y, { size: 8.5, color: LINE_COLORS[k], weight: "bold" });
    st.y += 18;
    w.text(full[k].title, M + 14, st.y, { size: 14, color: GOLD, font: "times", weight: "bold" });
    st.y += 18;
    w.paras(full[k].body, { x: M + 14, width: CW - 14 });
    w.doc.setFillColor(...LINE_COLORS[k]);
    w.doc.rect(M, y0 - 10, 2.5, Math.min(st.y - y0, 700), "F");
    st.y += 6;
  });

  if (chart) {
    w.newPage();
    w.eyebrow(L === "hi" ? "जन्म कुंडली" : "Janma Kundli");
    w.h2(u.kundli);
    const byHouse = {};
    PLANET_ORDER.forEach((k) => {
      const p = chart.planets?.[k];
      if (p?.house) (byHouse[p.house] = byHouse[p.house] || []).push(k);
    });
    w.kundli(chart.houseBaseSignIndex, byHouse, 260, W / 2);
    if (chart.chartBasis !== "lagna") {
      w.text(u.moon_basis, W / 2, st.y - 4, { size: 8.5, color: MUTED, align: "center" });
      st.y += 12;
    }
    if (full.lagna) {
      w.h3(u.lagna);
      w.paras(full.lagna);
    }
    w.h3(u.moon);
    w.paras(full.moon);
    w.h3(u.nak);
    w.paras(full.nakshatra);

    // elements donut
    const el = elementBalance(chart);
    w.ensure(190);
    w.h3(u.elements, CREAM);
    const cx = M + 65, cy = st.y + 60, r = 46;
    let a0 = -Math.PI / 2;
    el.forEach((e) => {
      if (!e.pct) return;
      const a1 = a0 + (e.pct / 100) * Math.PI * 2;
      doc.setDrawColor(...hex(e.color));
      doc.setLineWidth(18);
      let pa = a0;
      for (let a = a0 + 0.04; a <= a1 - 0.02; a += 0.04) {
        doc.line(cx + Math.cos(pa) * r, cy + Math.sin(pa) * r, cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        pa = a;
      }
      a0 = a1;
    });
    doc.setLineWidth(1);
    el.forEach((e, i) => {
      doc.setFillColor(...hex(e.color));
      doc.circle(M + 150, st.y + 22 + i * 22, 5, "F");
      w.text(`${e[L]}  ${e.pct}%`, M + 162, st.y + 26 + i * 22, { size: 11, color: CREAM });
    });
    st.y += 130;
    w.paras(full.elements);

    if (star) {
      w.ensure(150);
      w.h3(u.star, CREAM);
      w.card(112, (y0) => {
        w.text(star.name, M + 18, y0 + 28, { size: 18, color: GOLD, font: "times", weight: "bold" });
        w.text(`${u.pada} ${star.pada} · ${star.trait}`, M + 18, y0 + 46, { size: 9, color: MUTED });
        const rows = [
          [u.symbol, star.symbol],
          [u.deity, star.deity],
          [u.ruler, star.ruler],
          [u.animal, star.animal],
          [u.gana, star.gana],
        ];
        rows.forEach(([k, v], i) => {
          const col = i < 3 ? 0 : 1, row = i < 3 ? i : i - 3;
          w.text(k, M + 18 + col * 250, y0 + 68 + row * 15, { size: 9.5, color: MUTED });
          w.text(v, M + 88 + col * 250, y0 + 68 + row * 15, { size: 10, color: CREAM, weight: "bold" });
        });
      });
      w.paras(full.starNote);
    }

    // planets
    w.newPage();
    w.eyebrow(L === "hi" ? "नवग्रह" : "Navagraha");
    w.h2(u.planets);
    w.paras(u.planets_lede, { color: MUTED, size: 10.5 });
    const ptext = Object.fromEntries((full.planets || []).map((p) => [p.key, p.text]));
    PLANET_ORDER.forEach((k) => {
      const p = chart.planets?.[k];
      if (!p) return;
      const s = planetStrength(k, p.signIndex);
      const lines = w.wrap(ptext[k] || "", CW - 70, { size: 10.5 });
      w.ensure(lines.length * 15 + 54);
      const y0 = st.y;
      doc.setFillColor(...GOLD);
      doc.circle(M + 18, y0 + 6, 16, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(58, 10, 18);
      doc.text(PLANET_ABBR[k].en, M + 18, y0 + 10, { align: "center" });
      w.text(PLANET_NAMES[k][L], M + 46, y0 + 6, { size: 14, color: CREAM, font: "times", weight: "bold" });
      w.text(`${getRashiName(p.signIndex, L)}${p.house ? ` · ${p.house} ${u.house}` : ""}`, M + 46, y0 + 21, { size: 9.5, color: GOLD2 });
      for (let i = 0; i < 5; i++) {
        doc.setFillColor(...(i < s.level ? GOLD : [70, 50, 40]));
        doc.roundedRect(W - M - 150 + i * 18, y0 - 2, 15, 5, 2, 2, "F");
      }
      w.text(s[L], W - M, y0 + 16, { size: 8.5, color: GOLD, align: "right" });
      st.y = y0 + 38;
      w.paras(ptext[k], { x: M + 46, width: CW - 46, size: 10.5, lh: 15, gapAfter: 4 });
      doc.setDrawColor(...LINEC);
      doc.line(M, st.y, W - M, st.y);
      st.y += 16;
    });

    // dasha
    const d = dashaTimeline(chart, report.dob, report.birth_time);
    if (d) {
      w.newPage();
      w.eyebrow(L === "hi" ? "विंशोत्तरी दशा" : "Vimshottari Dasha");
      w.h2(u.dasha);
      w.paras(u.dasha_lede, { color: MUTED, size: 10.5 });
      const bar = (items, h, colorOf, labelOf) => {
        w.ensure(h + 40);
        const s0 = items[0].start.getTime(), s1 = items[items.length - 1].end.getTime(), span = s1 - s0;
        const y0 = st.y + 10;
        items.forEach((p) => {
          const x = M + ((p.start.getTime() - s0) / span) * CW;
          const ww = ((p.end - p.start) / span) * CW;
          doc.setFillColor(...colorOf(p));
          doc.rect(x, y0, ww, h, "F");
          doc.setDrawColor(...BG);
          doc.setLineWidth(1);
          doc.line(x, y0, x, y0 + h);
          doc.setFont("helvetica", "bold");
          doc.setFontSize(7.5);
          doc.setTextColor(40, 10, 16);
          const lab = labelOf(p, ww);
          if (lab) doc.text(lab, x + ww / 2, y0 + h / 2 + 3, { align: "center" });
          doc.setFont("helvetica", "normal");
          doc.setTextColor(...MUTED);
          doc.text(String(p.start.getFullYear()), x, y0 + h + 12);
        });
        const nx = M + ((d.now.getTime() - s0) / span) * CW;
        doc.setDrawColor(...CREAM);
        doc.setLineWidth(1.5);
        doc.line(nx, y0 - 6, nx, y0 + h + 4);
        doc.setFontSize(7.5);
        doc.setTextColor(...CREAM);
        st.y = y0 + h + 30;
        return nx;
      };
      bar(d.periods, 30, (p) => DASHA_COLORS[p.lord], (p, ww) => (ww > 46 ? PLANET_NAMES[p.lord].en : PLANET_ABBR[p.lord].en));
      w.h3(`${PLANET_NAMES[d.current.lord][L]} · ${fmtMonthYear(d.current.start, L)} – ${fmtMonthYear(d.current.end, L)}`);
      w.paras(full.dashaNow);
      w.text(u.inside_period, M, st.y, { size: 9.5, color: MUTED });
      st.y += 4;
      bar(d.subs, 20, (p) => (d.currentSub && p.lord === d.currentSub.lord ? GOLD : [140, 100, 110]), (p) => PLANET_ABBR[p.lord].en);
      if (full.dashaNext) w.tipBox(u.next, [full.dashaNext], false);
    }
  }

  // life areas
  const d9 = chart ? d9Houses(chart) : null;
  const order = ["nature", "love", "career", "money", "health", "family", "spirit"];
  order.forEach((id, idx) => {
    const a = (full.areas || []).find((x) => x.id === id);
    if (!a) return;
    if (idx % 2 === 0) w.newPage();
    w.eyebrow(u.areas[id]);
    w.h2(u.areas[id]);
    w.paras(a.body);
    if (id === "career" && full.careerFields?.length) w.tipBox(u.fields, [full.careerFields.join("  ·  ")], false);
    if (id === "love" && d9) {
      w.ensure(240);
      w.h3(`${u.d9} · ${u.d9_sub}`);
      w.kundli(d9.ascSign, d9.houses, 190, W / 2);
      w.paras(full.d9);
    }
    w.quote(a.quote);
    if (a.tips?.length) w.tipBox(u.try_week, a.tips);
  });

  // years
  w.newPage();
  w.eyebrow(L === "hi" ? "आगे का सफ़र" : "The road ahead");
  w.h2(u.years);
  w.paras(u.years_lede, { color: MUTED, size: 10.5 });
  const months = full.months2027 || [];
  if (months.length) {
    w.h3(`${full.forecastYear || ""} ${u.year_glance}`, CREAM);
    w.ensure(150);
    const gx = M + 10, gw = CW - 20, gy = st.y + 10, gh = 100;
    const xs = months.map((_, i) => gx + (i * gw) / Math.max(months.length - 1, 1));
    const ys = months.map((m) => gy + gh - ((Math.min(10, Math.max(1, m.momentum)) - 1) * gh) / 9);
    doc.setDrawColor(...GOLD);
    doc.setLineWidth(2);
    for (let i = 1; i < xs.length; i++) doc.line(xs[i - 1], ys[i - 1], xs[i], ys[i]);
    const peaks = months.map((m, i) => ({ m, i })).sort((a, b) => b.m.momentum - a.m.momentum).slice(0, 3).map((p) => p.i);
    months.forEach((m, i) => {
      doc.setFillColor(...(peaks.includes(i) ? GOLD : GOLD2));
      doc.circle(xs[i], ys[i], peaks.includes(i) ? 3.5 : 2.4, "F");
      w.text(String(m.month).slice(0, 3), xs[i], gy + gh + 16, { size: 8, color: MUTED, align: "center" });
      if (peaks.includes(i)) w.text(m.label, xs[i], ys[i] - 8, { size: 7.5, color: CREAM, align: "center" });
    });
    st.y = gy + gh + 30;
    w.paras(u.graph_note, { size: 8.5, color: MUTED, lh: 12 });
  }
  (full.years || []).forEach((y) => {
    w.ensure(70);
    doc.setDrawColor(...GOLD);
    doc.setLineWidth(2);
    doc.setFillColor(...BG);
    doc.circle(M + 6, st.y - 5, 6, "FD");
    w.text(String(y.year), M + 22, st.y, { size: 18, color: GOLD, font: "times", weight: "bold" });
    st.y += 18;
    w.text(y.theme, M + 22, st.y, { size: 11.5, color: CREAM, weight: "bold" });
    st.y += 17;
    w.paras(y.text, { x: M + 22, width: CW - 22 });
    st.y += 6;
  });

  // closing
  w.newPage();
  st.y = 160;
  w.text(`${u.last}, ${first}`, W / 2, st.y, { size: 22, color: CREAM, font: "times", weight: "bold", align: "center" });
  st.y += 36;
  w.paras(full.closing, { x: M + 30, width: CW - 60, align: "center", justify: false, size: 12, lh: 18 });
  st.y += 10;
  w.text("— Palmara", W / 2, st.y, { size: 18, color: GOLD, font: "times", weight: "bold", align: "center" });
  st.y += 50;
  w.paras(u.method, { size: 8.5, color: MUTED, lh: 12, align: "center", justify: false, x: M + 30, width: CW - 60 });

  w.footerAndNumbers();
  return doc;
}

export async function generateFullReportPdf(params) {
  const doc = await buildFullDoc(params);
  doc.save(`Palmara-reading-${(params.report.name || "").split(" ")[0] || "you"}.pdf`);
}

export async function generateFullReportPdfBase64(params) {
  const doc = await buildFullDoc(params);
  return doc.output("datauristring").split(",")[1] || "";
}

// ---------------- extras (deep-dives, forecast, Milan, question) ----------------
export async function generateThemedExtraPdf({ name, extra, facts, lang = "en", fileName = "Palmara-extra", heading }) {
  const L = lang === "hi" ? "hi" : "en";
  const w = await createWriter(L);
  const { doc, W, CW, st } = w;
  w.cover({ kicker: heading || "", name: extra.title || name, born: name, badges: [] });
  w.newPage();
  if (extra.intro) w.paras(extra.intro, { size: 12, lh: 18, color: GOLD });
  if (facts?.guna) {
    const g = facts.guna;
    w.h3(`${L === "hi" ? "गुण मिलान" : "Guna Milan"}: ${g.total} / 36`);
    Object.entries(g.scores).forEach(([k, v]) => {
      w.ensure(18);
      w.text(k[0].toUpperCase() + k.slice(1), M, st.y, { size: 10, color: MUTED });
      doc.setFillColor(70, 50, 40);
      doc.roundedRect(M + 110, st.y - 7, CW - 170, 7, 3, 3, "F");
      doc.setFillColor(...GOLD);
      if (v > 0) doc.roundedRect(M + 110, st.y - 7, ((CW - 170) * v) / g.max[k], 7, 3, 3, "F");
      w.text(`${v}/${g.max[k]}`, W - M, st.y, { size: 10, color: CREAM, align: "right" });
      st.y += 17;
    });
    st.y += 10;
  }
  const tipLabel = L === "hi" ? "इस हफ़्ते करें" : "Try this week";
  const bestLabel = L === "hi" ? "किसके लिए सबसे अच्छा" : "Best for";
  (extra.sections || []).forEach((s) => {
    w.ensure(80);
    w.h2(s.heading);
    w.paras(s.body);
    if (s.tip) w.tipBox(tipLabel, [s.tip], false);
  });
  if (extra.months?.length) {
    extra.months.forEach((m) => {
      w.ensure(80);
      w.h3(`${m.month} · ${m.theme}`);
      w.paras(m.focus);
      if (m.bestFor) w.tipBox(bestLabel, [m.bestFor], false);
      w.paras(m.care, { color: MUTED, size: 10.5 });
      st.y += 6;
    });
  }
  if (extra.closing) w.quote(extra.closing.length < 160 ? extra.closing : "");
  if (extra.closing && extra.closing.length >= 160) w.paras(extra.closing, { color: GOLD });
  w.footerAndNumbers();
  doc.save(`${fileName}.pdf`);
}

// ---------------- printable Kundli ----------------
export async function generateThemedKundliPdf({ name, chart, lang = "en", birth }) {
  const L = lang === "hi" ? "hi" : "en";
  const u = FR_UI[L];
  const w = await createWriter(L);
  const { doc, W, CW, st } = w;
  st.y = 90;
  w.text("Palmara", W / 2, 70, { size: 20, color: GOLD, font: "times", weight: "bold", align: "center" });
  w.text(name, W / 2, st.y + 10, { size: 22, color: CREAM, font: "times", weight: "bold", align: "center" });
  st.y += 32;
  if (birth) w.text(`${u.born} ${birth.dob}${birth.time ? ` · ${birth.time}` : ""} · ${birth.place}`, W / 2, st.y, { size: 10, color: MUTED, align: "center" });
  st.y += 26;
  const byHouse = {};
  PLANET_ORDER.forEach((k) => {
    const p = chart?.planets?.[k];
    if (p?.house) (byHouse[p.house] = byHouse[p.house] || []).push(k);
  });
  w.kundli(chart.houseBaseSignIndex, byHouse, 330, W / 2);
  const star = nakshatraCard(chart, L);
  const facts = [];
  if (chart.ascendantSignIndex != null) facts.push([u.lagna, getRashiName(chart.ascendantSignIndex, L)]);
  facts.push([u.moon, getRashiName(chart.moonSignIndex, L)]);
  if (star) facts.push([u.nak, `${star.name} · ${u.pada} ${star.pada}`]);
  facts.forEach(([k, v], i) => {
    const x = M + (i * CW) / facts.length + CW / facts.length / 2;
    w.text(String(k).toUpperCase(), x, st.y, { size: 8, color: MUTED, align: "center" });
    w.text(v, x, st.y + 18, { size: 13, color: GOLD, font: "times", weight: "bold", align: "center" });
  });
  st.y += 44;
  PLANET_ORDER.forEach((k) => {
    const p = chart.planets?.[k];
    if (!p) return;
    const s = planetStrength(k, p.signIndex);
    w.text(PLANET_NAMES[k][L], M, st.y, { size: 10.5, color: CREAM });
    w.text(getRashiName(p.signIndex, L), M + 120, st.y, { size: 10.5, color: CREAM });
    w.text(`${p.degreeInSign.toFixed(2)}°`, M + 240, st.y, { size: 10.5, color: CREAM });
    w.text(p.house ? String(p.house) : "—", M + 310, st.y, { size: 10.5, color: CREAM });
    w.text(s[L], W - M, st.y, { size: 9, color: GOLD, align: "right" });
    st.y += 17;
  });
  w.footerAndNumbers();
  doc.save("Palmara-kundli.pdf");
}
