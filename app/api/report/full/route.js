import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabaseClient";
import { callGeminiJSON } from "@/lib/gemini";
import { chartSummary } from "@/lib/chartSummary";
import { factsForPrompt } from "@/lib/reportFacts";
import { HAND_SHAPE_TRAITS, linePromptText } from "@/lib/palmSnapshot";

export const maxDuration = 120;

const S = { type: "STRING" };
const ARR = (items) => ({ type: "ARRAY", items });
const OBJ = (properties) => ({ type: "OBJECT", properties, required: Object.keys(properties) });

const SCHEMA_A = OBJ({
  oneLine: S,
  gifts: ARR(S),
  watchOuts: ARR(S),
  handIntro: S,
  heart: OBJ({ title: S, body: S }),
  head: OBJ({ title: S, body: S }),
  life: OBJ({ title: S, body: S }),
  fate: OBJ({ title: S, body: S }),
  lagna: S,
  moon: S,
  nakshatra: S,
  elements: S,
  starNote: S,
  planets: ARR(OBJ({ key: S, text: S })),
  dashaNow: S,
  dashaNext: S,
  d9: S,
});

const SCHEMA_B = OBJ({
  areas: ARR(OBJ({ id: S, body: S, quote: S, tips: ARR(S) })),
  careerFields: ARR(S),
  months2027: ARR(OBJ({ month: S, momentum: { type: "INTEGER" }, label: S })),
  years: ARR(OBJ({ year: { type: "INTEGER" }, theme: S, text: S })),
  closing: S,
});

const VOICE = `Voice (this is a PAID report, it must feel personal, generous and worth every rupee):
- Talk like a wise, warm elder sitting across from them over chai. Conversational, natural, "you" everywhere, short and long sentences mixed. Everyday Indian-life examples (family functions, office, parents' calls, festivals, friends) so they think "that's exactly me".
- Be specific: keep naming their actual placements and hand features from the facts and explain each in plain words. No generic horoscope filler. Connect palm and chart where they agree or contrast.
- Honest and hopeful: traditional Vedic astrology and Samudrik Shastra for reflection. Never promise outcomes, exact dates, amounts, marriage or health results. No fear words (cursed, doomed, dangerous). Never push paid pujas, remedies or gemstones to buy. Health = gentle traditional guidance, doctor first.
- Use ONLY the facts given. Never invent placements, yogas or dashas.
- Plain text only (no markdown, asterisks or emojis). Separate paragraphs inside a field with a blank line.`;

function langLine(lang) {
  return lang === "hi"
    ? "Write everything in natural spoken Hindi (Devanagari), the way people actually talk, not textbook or heavy Sanskrit Hindi. Keep planet/sign names in common Hindi (सूर्य, चंद्र, सिंह लग्न, कर्क राशि)."
    : "Write everything in simple, warm Indian English.";
}

function context(report) {
  const shape = HAND_SHAPE_TRAITS[report.hand_shape] ? report.hand_shape : "earth";
  return `Person: ${report.name}. Born ${report.dob}${report.birth_time_unknown ? " (birth time unknown)" : report.birth_time ? ` at ${report.birth_time}` : ""} in ${report.birth_place}.
Palm (Samudrik Shastra): ${shape} hand — ${HAND_SHAPE_TRAITS[shape].en} Only the hand SHAPE was read from the photo; we never measured any line ourselves.
Heart line: ${linePromptText("heart", report.palm_lines?.heart, "en")}.
Fate line: ${linePromptText("fate", report.palm_lines?.fate, "en")}.
Head line and life line: not measured; describe what is traditionally typical for this hand type, phrased "hands like yours usually…".
For a line the person described themselves, say "you told us…" / "as you noticed…"; for any other line use "hands like yours usually…". Never say we saw a line in their photo. Line titles follow the same rule (e.g. "Deep and clear, as you told us" or "Usually steady and well-defined").
Chart:
${chartSummary(report.chart)}
${report.chart ? factsForPrompt(report) : ""}`;
}

function promptA(report, lang) {
  const hasD9 = report.chart?.navamsaAscendantSignIndex != null;
  return `You are Palmara's senior astrologer writing the first half of ${report.name}'s full paid reading.
${langLine(lang)}
${VOICE}

${context(report)}

Write these fields:
- oneLine: one memorable line that captures them (e.g. "A lion on the outside, a soft-hearted river on the inside."), 8-14 words.
- gifts: exactly 3 strengths, each one sentence naming the placement or palm feature behind it in brackets at the end.
- watchOuts: exactly 3 gentle patterns to watch, one sentence each.
- handIntro: 120-160 words on their hand type, what it says about them, and how it balances or matches their chart.
- heart, head, life, fate: each with a short title describing the line (4-7 words, e.g. "Deep and long, curving up") and a body of 110-150 words.
- lagna: 110-150 words on their Ascendant (how the world sees them). If birth time is unknown, explain the reading uses the Moon sign as base and keep this about first impressions.
- moon: 110-150 words on their Moon sign (who they are inside).
- nakshatra: 110-150 words on their birth star and pada.
- elements: 100-140 words interpreting their element balance (mention any missing element and what the hand or other placements do about it).
- starNote: 50-70 words on what their nakshatra's symbol and deity teach them.
- planets: exactly 9 items, keys sun, moon, mars, mercury, jupiter, venus, saturn, rahu, ketu, each text 60-85 words: what this planet's sign, house and strength mean for them in daily life.
- dashaNow: 160-210 words on the Mahadasha and sub-period they are in now, what it traditionally favours, and how to use it.
- dashaNext: 70-100 words on the next Mahadasha.
- d9: ${hasD9 ? "120-160 words on their Navamsa (D9) chart for marriage and inner strength, highlighting the 1-2 most notable placements." : 'write an empty string "".'}`;
}

// From October on, "the year ahead" means next year.
function forecastYear() {
  const d = new Date();
  return d.getMonth() >= 9 ? d.getFullYear() + 1 : d.getFullYear();
}

function promptB(report, lang) {
  const y = forecastYear();
  return `You are Palmara's senior astrologer writing the second half of ${report.name}'s full paid reading.
${langLine(lang)}
${VOICE}

${context(report)}

Write these fields:
- areas: exactly 7 items in this order with these ids: "nature" (personality), "love" (love and marriage, include the 7th house and Venus), "career" (career and purpose, include fields that suit them and job vs business), "money" (money and wealth: earning, saving vs spending, traps, family money), "health" (health and energy, traditional guidance only, mention a doctor comes first), "family" (family and home), "spirit" (inner world and spirituality, practical not preachy).
  For each: body of 300-400 words in 3-4 paragraphs (blank line between), quote = one warm, quotable line (10-18 words) for that area, tips = exactly 3 short practical tips (one sentence each) they can start this week.
- careerFields: 6-8 specific fields or roles that suit them (2-4 words each).
- months2027: exactly 12 items, Jan to Dec ${y} (month names in the report language), momentum 1-10 = how much momentum the month tends to carry for them as a general theme, label = 2-3 words (e.g. "fresh start", "slow down", "festive peak"). Vary it realistically; no month below 3.
- years: exactly 5 items for ${y} to ${y + 4}: theme 3-6 words, text 90-120 words with one practical pointer. Tie them to the dasha periods given where it fits.
- closing: a heartfelt last word to them by first name, 140-180 words, like a blessing from an elder, ending on hope.`;
}

export async function POST(request) {
  try {
    const { reportId, lang: rawLang } = await request.json();
    const lang = rawLang === "hi" ? "hi" : "en";
    if (!reportId) return NextResponse.json({ error: "Missing reportId" }, { status: 400 });
    const supabase = getSupabase();
    const { data: report } = await supabase
      .from("reports")
      .select("name, dob, birth_time, birth_time_unknown, birth_place, hand_shape, seed, chart, paid, full_report, palm_lines")
      .eq("id", reportId)
      .single();
    if (!report) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (!report.paid) return NextResponse.json({ error: "Not unlocked" }, { status: 403 });
    if (report.full_report?.[lang]) return NextResponse.json({ full: report.full_report[lang] });

    const opts = { timeoutMs: 100000, generationConfig: { maxOutputTokens: 40000, temperature: 0.85 } };
    const [a, b] = await Promise.all([
      callGeminiJSON(promptA(report, lang), SCHEMA_A, opts),
      callGeminiJSON(promptB(report, lang), SCHEMA_B, opts),
    ]);
    if (a?.quotaExceeded || b?.quotaExceeded) return NextResponse.json({ error: "busy" }, { status: 429 });
    if (!a?.planets || !b?.areas) return NextResponse.json({ error: "failed" }, { status: 502 });

    const full = { ...a, ...b, v: 1, forecastYear: forecastYear(), writtenAt: new Date().toISOString() };
    // re-read so two languages written in parallel don't overwrite each other
    const { data: latest } = await supabase.from("reports").select("full_report").eq("id", reportId).single();
    await supabase.from("reports").update({ full_report: { ...(latest?.full_report || {}), [lang]: full } }).eq("id", reportId);
    return NextResponse.json({ full });
  } catch (err) {
    console.error("full report failed:", err);
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}
