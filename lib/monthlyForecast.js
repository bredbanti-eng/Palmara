// Monthly forecast for "Monthly forecast · 12 months" subscribers: the
// planets' real sidereal positions for the middle of that month, read
// against the person's own chart (houses from their Moon sign, and from
// the Lagna when birth time is known), written by Gemini.
import { computeVedicChart } from "./vedicChart";
import { callGeminiJSON } from "./gemini";
import { chartSummary } from "./chartSummary";
import { getRashiName, PLANET_NAMES } from "./vedicKnowledge";

const SCHEMA = {
  type: "OBJECT",
  properties: {
    title: { type: "STRING" },
    intro: { type: "STRING" },
    sections: {
      type: "ARRAY",
      items: { type: "OBJECT", properties: { heading: { type: "STRING" }, body: { type: "STRING" }, tip: { type: "STRING" } }, required: ["heading", "body", "tip"] },
    },
    closing: { type: "STRING" },
  },
  required: ["title", "intro", "sections", "closing"],
};

import { monthKey, monthLabel } from "./monthlyForecastClient";
export { monthKey, monthLabel };

async function transits(ym) {
  const [y, m] = ym.split("-");
  const t = await computeVedicChart({ dob: `${y}-${m}-15`, birthTime: "12:00 PM", birthTimeUnknown: false, birthPlace: "New Delhi" }).catch(() => null);
  return t?.planets || null;
}

export async function writeMonthlyForecast(report, ym, lang = "en") {
  const L = lang === "hi" ? "hi" : "en";
  const tr = await transits(ym);
  const natal = report.chart;
  let transitLines = "Transit positions unavailable; give general guidance from the natal chart only.";
  if (tr && natal?.moonSignIndex != null) {
    transitLines = ["sun", "mars", "mercury", "jupiter", "venus", "saturn", "rahu", "ketu"]
      .filter((k) => tr[k])
      .map((k) => {
        const s = tr[k].signIndex;
        const fromMoon = ((s - natal.moonSignIndex + 12) % 12) + 1;
        const fromLagna = natal.ascendantSignIndex != null && natal.chartBasis === "lagna" ? `, house ${((s - natal.ascendantSignIndex + 12) % 12) + 1} from their Lagna` : "";
        return `${PLANET_NAMES[k].en} in ${getRashiName(s, "en")} (house ${fromMoon} from their Moon${fromLagna})`;
      })
      .join("; ");
  }
  const prompt = `You are Palmara's astrologer writing ${report.name}'s personal forecast for ${monthLabel(ym, "en")}.
${L === "hi" ? "Write in natural spoken Hindi (Devanagari), not textbook Hindi." : "Write in simple, warm Indian English."}
Talk like a wise, warm elder: conversational, "you" everywhere, everyday Indian examples. Specific to them, naming the actual placements below and explaining them simply.
Honest and hopeful: traditional Vedic astrology for reflection. Never promise outcomes, exact dates, money amounts, marriage or health results. No fear words. Never push paid pujas, remedies or gemstones. Health = gentle guidance, doctor first. Use only the facts given; never invent yogas or dashas. Plain text, no markdown or emojis; separate paragraphs with a blank line.

Their birth chart:
${chartSummary(natal)}

Planets this month (sidereal, mid-month): ${transitLines}

Write: title (with their first name and the month), intro (3-4 sentences on the overall feel of the month), exactly 4 sections in this order: "Work & money", "Love & family", "Mind & health", "Best use of this month" — each body 120-170 words in 2 paragraphs and a "tip" of one practical sentence for this month. closing: 2-3 encouraging sentences.`;
  const res = await callGeminiJSON(prompt, SCHEMA, { timeoutMs: 80000, generationConfig: { maxOutputTokens: 12000, temperature: 0.8 } });
  if (!res || res.quotaExceeded || !res.title) return null;
  return res;
}
