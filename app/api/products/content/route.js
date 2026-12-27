import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabaseClient";
import { callGeminiJSON } from "@/lib/gemini";
import { PRODUCTS, expandItems } from "@/lib/products";
import { computeVedicChart } from "@/lib/vedicChart";
import { chartSummary, mangalDosha } from "@/lib/chartSummary";
import { gunaMilan, KOOTA_LABELS } from "@/lib/gunaMilan";
import { getRashiName } from "@/lib/vedicKnowledge";
import { writeMonthlyForecast, monthKey } from "@/lib/monthlyForecast";

export const maxDuration = 120;

const DEEP_SCHEMA = {
  type: "OBJECT",
  properties: {
    title: { type: "STRING" },
    intro: { type: "STRING" },
    sections: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: { heading: { type: "STRING" }, body: { type: "STRING" }, tip: { type: "STRING" } },
        required: ["heading", "body", "tip"],
      },
    },
    closing: { type: "STRING" },
  },
  required: ["title", "intro", "sections", "closing"],
};

const FORECAST_SCHEMA = {
  type: "OBJECT",
  properties: {
    title: { type: "STRING" },
    intro: { type: "STRING" },
    months: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          month: { type: "STRING" },
          theme: { type: "STRING" },
          focus: { type: "STRING" },
          bestFor: { type: "STRING" },
          care: { type: "STRING" },
        },
        required: ["month", "theme", "focus", "bestFor", "care"],
      },
    },
    closing: { type: "STRING" },
  },
  required: ["title", "intro", "months", "closing"],
};

const RULES = `
How to write (this is a paid reading, so it must feel personal, generous and worth every rupee):
- Talk like a wise, warm elder sitting across from them over chai: conversational, natural, like you're speaking to them, not writing a report. Use "you" constantly. Short and long sentences mixed. Light everyday examples from Indian life (family, work, festivals, phone calls with parents, office, friends) so they think "yes, that's exactly me".
- Be specific to THIS person: keep naming their actual placements from the chart facts (e.g. "your Moon in Sagittarius", "Venus sitting in your 7th house") and their hand type, and explain in plain words what each one means for them. Never generic horoscope filler.
- Every section must give them something to DO: a practical, kind, doable tip.
- Honest and hopeful: traditional Vedic astrology and palmistry for reflection. Never promise or guarantee outcomes, dates, money amounts, marriage, or health results. No fear, never "cursed", "doomed" or "dangerous". Never push paid pujas, remedies or gemstones to buy.
- Only use the chart facts given. Never invent placements, yogas or dashas.
- Hindi: natural spoken Hindi in Devanagari, the way people actually talk (हम-आप वाली बोलचाल), not heavy Sanskrit or textbook Hindi. English: simple, warm Indian English.
- Plain text only inside fields: no markdown, no asterisks, no emojis.`;

function personBlock(report) {
  const palm = report.kind === "chart" || !report.hand_shape || report.hand_shape === "none"
    ? "No palm photo was given for this reading: use the birth chart only and never mention a palm, hand or lines."
    : `Hand type (Samudrik Shastra): ${report.hand_shape}.`;
  return `Person: ${report.name}. Born ${report.dob}${report.birth_time_unknown ? " (birth time unknown)" : report.birth_time ? ` at ${report.birth_time}` : ""} in ${report.birth_place}.
${palm}
${chartSummary(report.chart)}`;
}

const FOCUS = {
  love: "love, relationships and marriage. Exactly 7 sections in this order: how you love (your emotional nature, Moon); what your heart really needs from a partner; the kind of person who truly suits you (Venus, 7th house: their nature, not looks); your patterns in relationships, the good ones and the ones that trip you up; marriage and long-term partnership in your chart; family, in-laws and balancing love with duty; how to make love last, with 3 small daily habits.",
  money: "money and wealth. Exactly 7 sections in this order: your natural relationship with money (where it comes from emotionally); how you earn best (2nd and 11th houses, Jupiter); saver or spender, and why; your wealth-building strengths; money traps to watch for, gently; family money, lending and helping others; a simple money routine that suits your nature, with 3 concrete habits.",
  career: "career and purpose. Exactly 7 sections in this order: your work nature (Sun, 10th house); fields and roles that fit you, with 5-6 concrete examples; leader, builder or specialist: your natural style; job vs business vs freelancing for you; how you handle pressure, bosses and change (Saturn, Mercury); growth: when and how you tend to rise; finding meaning in your work, with 3 steps to take this year.",
};

async function buildPrompt(item, report, input, lang) {
  const L = lang === "hi" ? "Hindi" : "English";
  const base = `${personBlock(report)}\n${RULES}\nWrite in ${L}.`;
  if (FOCUS[item]) {
    return { schema: DEEP_SCHEMA, prompt: `${base}\n\nWrite a detailed personal deep-dive on ${FOCUS[item]}
Title: personal, with their first name. Intro: 4-5 warm sentences that make them feel seen and set up what's coming. Each section: a friendly heading, a body of 180-240 words in 2-3 paragraphs (separate paragraphs with a blank line), and a "tip" of 1-2 sentences they can act on this week. Closing: 4-5 heartfelt, encouraging sentences, like a blessing from an elder.` };
  }
  if (item === "forecast_2027") {
    return { schema: FORECAST_SCHEMA, prompt: `${base}\n\nWrite a month-by-month guide for January to December 2027 (all 12 months, month names in ${L}). For each month: theme (3-6 words), focus (5-7 conversational sentences covering work/money, love/family and their own mind/health energy for that month, and tie it to the season or festivals of that month where natural, e.g. Holi in March, Diwali in Oct/Nov), bestFor (one line: what this month is best used for), and care (2-3 gentle sentences on what to be mindful of). Base it on their Moon sign, Ascendant and planets as general traditional guidance, not exact transit predictions; never claim exact dates of events. Title with their first name. Intro: 5-6 sentences describing the overall feel of 2027 for them. Closing: 4-5 encouraging sentences.` };
  }
  if (item === "question") {
    return { schema: DEEP_SCHEMA, prompt: `${base}\n\nThey asked this question: "${input?.question}"\nAnswer it like a caring astrologer who has really thought about their situation, in 5 sections: what's really behind this question for you; what your chart says about it (name the relevant placements and explain them simply); what your hand adds (skip this one and split its space between the others if no palm was given); what to keep in mind and the choices in front of you; what to do next, step by step. Each section: body of 170-230 words in 2-3 paragraphs (blank line between paragraphs) and a 1-2 sentence "tip". Title should restate the question briefly. Intro 4-5 sentences that show you understood the question; closing 4-5 reassuring sentences. If the question asks for a guaranteed prediction, medical, legal or financial advice, gently say astrology can't promise that and offer reflective guidance instead.` };
  }
  if (item === "milan") {
    const p = input?.partner || {};
    const partnerChart = await computeVedicChart(p).catch(() => null);
    const mine = mangalDosha(report.chart);
    const theirs = mangalDosha(partnerChart);
    const brideIsMe = input?.brideIs === "me";
    const guna = brideIsMe ? gunaMilan(partnerChart, report.chart) : gunaMilan(report.chart, partnerChart);
    const gunaLine = guna
      ? `Ashtakoota Guna Milan (computed, ${brideIsMe ? `${p.name} as groom, ${report.name} as bride` : `${report.name} as groom, ${p.name} as bride`}): total ${guna.total}/36. ` +
        Object.entries(guna.scores).map(([k, v]) => `${KOOTA_LABELS[k].en} ${v}/${guna.max[k]}`).join(", ") +
        `.${guna.nadiDosha ? " Nadi Dosha present (same Nadi)." : ""}${guna.bhakootDosha ? " Bhakoot Dosha present." : ""} Traditionally 18+ is considered acceptable, 28+ very good. Explain the score calmly; a low koota is an area to work on, never a verdict.`
      : "Guna Milan could not be computed.";
    const facts = {
      guna,
      partnerChart,
      you: { moon: report.chart?.moonSignIndex, mangal: mine },
      partner: { moon: partnerChart?.moonSignIndex, mangal: theirs },
    };
    const doshaLine = (m) => (m ? (m.present ? `Mars in house ${m.house}: Mangal Dosha present by the traditional rule` : `Mars in house ${m.house}: no Mangal Dosha by the traditional rule`) : "Mangal Dosha could not be checked");
    return {
      schema: DEEP_SCHEMA,
      facts,
      prompt: `${base}\n\nPartner: ${p.name}. Born ${p.dob}${p.birthTimeUnknown ? " (birth time unknown)" : p.birthTime ? ` at ${p.birthTime}` : ""} in ${p.birthPlace}.
${chartSummary(partnerChart)}
${gunaLine}
Mangal Dosha check — ${report.name}: ${doshaLine(mine)}. ${p.name}: ${doshaLine(theirs)}. (Traditionally, when both have it or neither has it, it is considered balanced.)

Write a Kundli Milan compatibility reading for the two of them in 8 sections: your Guna Milan score in plain words (what the total means, the strongest and weakest kootas and what each means in daily life); your emotional bond (compare Moon signs and nakshatras); how you two talk, argue and make up; love, attraction and romance (Venus, Mars); daily life together (habits, money, chores, space); families, in-laws and traditions; the Mangal Dosha result explained calmly; how to make this relationship strong, with 3-4 things to do together. Use both names naturally, as if talking to the couple. Each section: body of 170-230 words in 2-3 paragraphs (blank line between paragraphs) and a 1-2 sentence "tip" for the couple. Intro and closing 4-5 sentences each. Be balanced and kind: show strengths and areas to work on. Never say the match is bad or doomed.`,
    };
  }
  return null;
}

export async function POST(request) {
  try {
    const { reportId, item, lang: rawLang, purchaseId, month } = await request.json();
    const lang = rawLang === "hi" ? "hi" : "en";
    if (item === "monthly") return monthly(reportId, lang, month);
    if (!reportId || !PRODUCTS[item]?.ai) return NextResponse.json({ error: "Bad request" }, { status: 400 });

    const supabase = getSupabase();
    const { data: purchases } = await supabase
      .from("purchases")
      .select("id, items, content, input")
      .eq("report_id", reportId)
      .eq("paid", true)
      .order("created_at", { ascending: false }); // latest first: a new question or partner gets its own answer

    const purchase = purchaseId
      ? (purchases || []).find((p) => p.id === purchaseId && expandItems(p.items).includes(item))
      : (purchases || []).find((p) => expandItems(p.items).includes(item));
    if (!purchase) return NextResponse.json({ error: "Not purchased" }, { status: 403 });

    const cached = purchase.content?.[item]?.[lang];
    if (cached) return NextResponse.json({ content: cached, facts: purchase.content?.[item]?.facts || null });

    const { data: report } = await supabase
      .from("reports")
      .select("name, dob, birth_time, birth_time_unknown, birth_place, hand_shape, kind, chart")
      .eq("id", reportId)
      .single();
    if (!report) return NextResponse.json({ error: "Report not found" }, { status: 404 });

    const built = await buildPrompt(item, report, purchase.input, lang);
    if (!built) return NextResponse.json({ error: "Unsupported item" }, { status: 400 });

    const result = await callGeminiJSON(built.prompt, built.schema, { timeoutMs: 100000, generationConfig: { maxOutputTokens: 30000, temperature: 0.85 } });
    if (result?.quotaExceeded) {
      return NextResponse.json({ error: "We're getting a lot of requests right now. Please try again in a minute." }, { status: 429 });
    }
    if (!result || !result.title) return NextResponse.json({ error: "Could not write this right now. Please try again." }, { status: 502 });

    const facts = built.facts
      ? {
          youMoon: getRashiName(built.facts.you.moon, lang) || null,
          partnerMoon: getRashiName(built.facts.partner.moon, lang) || null,
          youMangal: built.facts.you.mangal,
          partnerMangal: built.facts.partner.mangal,
          guna: built.facts.guna,
        }
      : null;

    const nextContent = { ...(purchase.content || {}), [item]: { ...(purchase.content?.[item] || {}), [lang]: result, ...(facts ? { facts } : {}) } };
    await supabase.from("purchases").update({ content: nextContent }).eq("id", purchase.id);

    return NextResponse.json({ content: result, facts });
  } catch (err) {
    console.error("content generation failed:", err);
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}

// Monthly forecast subscribers: this month's (or a past month's) forecast,
// written once per language and kept on the subscription purchase.
async function monthly(reportId, lang, month) {
  const supabase = getSupabase();
  const { data: subs } = await supabase
    .from("purchases")
    .select("id, content")
    .eq("report_id", reportId)
    .eq("paid", true)
    .contains("items", ["monthly_year"])
    .order("created_at", { ascending: false });
  const sub = (subs || [])[0];
  if (!sub) return NextResponse.json({ error: "Not purchased" }, { status: 403 });
  const ym = /^\d{4}-\d{2}$/.test(month || "") ? month : monthKey();
  const cached = sub.content?.months?.[ym]?.[lang];
  if (cached) return NextResponse.json({ content: cached, month: ym });
  if (ym !== monthKey()) return NextResponse.json({ error: "Not available" }, { status: 404 });
  if (sub.content?.validUntil && new Date(sub.content.validUntil) < new Date()) return NextResponse.json({ error: "expired" }, { status: 403 });
  const { data: report } = await supabase.from("reports").select("name, chart, kind").eq("id", reportId).single();
  const res = await writeMonthlyForecast(report, ym, lang);
  if (!res) return NextResponse.json({ error: "Could not write this right now. Please try again." }, { status: 502 });
  const { data: fresh } = await supabase.from("purchases").select("content").eq("id", sub.id).single();
  const c = fresh?.content || {};
  const months = { ...(c.months || {}), [ym]: { ...((c.months || {})[ym] || {}), [lang]: res } };
  await supabase.from("purchases").update({ content: { ...c, months } }).eq("id", sub.id);
  return NextResponse.json({ content: res, month: ym });
}
