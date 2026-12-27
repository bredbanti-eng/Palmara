import { getRashiName, getNakshatraInfo, PLANET_NAMES } from "./vedicKnowledge";

// Plain-English chart facts for AI prompts, built only from the computed
// chart so the model never has to guess a placement.
export function chartSummary(chart) {
  if (!chart) return "Birth chart unavailable; rely on the palm and general guidance only. Do not invent placements.";
  const lines = [];
  lines.push(`Chart basis: ${chart.chartBasis === "lagna" ? "Ascendant (birth time known)" : "Moon sign (birth time or place uncertain), houses counted from the Moon"}.`);
  if (chart.ascendantSignIndex != null) lines.push(`Ascendant (Lagna): ${getRashiName(chart.ascendantSignIndex, "en")}.`);
  if (chart.moonSignIndex != null) lines.push(`Moon sign (Chandra Rashi): ${getRashiName(chart.moonSignIndex, "en")}.`);
  if (chart.nakshatra) {
    const n = getNakshatraInfo(chart.nakshatra.index, "en");
    if (n) lines.push(`Nakshatra: ${n.name}, pada ${chart.nakshatra.pada}.`);
  }
  for (const [key, p] of Object.entries(chart.planets || {})) {
    lines.push(`${PLANET_NAMES[key]?.en || key}: ${getRashiName(p.signIndex, "en")}${p.house ? `, house ${p.house}` : ""}.`);
  }
  return lines.join("\n");
}

// Mangal Dosha (Kuja Dosha): Mars in houses 1, 2, 4, 7, 8 or 12 counted
// from the chart basis. Returns { present, house } or null if unknown.
export function mangalDosha(chart) {
  const h = chart?.planets?.mars?.house;
  if (!h) return null;
  return { present: [1, 2, 4, 7, 8, 12].includes(h), house: h };
}
