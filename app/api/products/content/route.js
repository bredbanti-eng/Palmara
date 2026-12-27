import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabaseClient";
import { callGeminiJSON } from "@/lib/gemini";
import { PRODUCTS, expandItems } from "@/lib/products";
import { computeVedicChart } from "@/lib/vedicChart";
import { chartSummary, mangalDosha } from "@/lib/chartSummary";
import { gunaMilan, KOOTA_LABELS } from "@/lib/gunaMilan";
import { getRashiName } from "@/lib/vedicKnowledge";

export const maxDuration = 60;

const DEEP_SCHEMA = {
  type: "OBJECT",
  properties: {
    title: { type: "STRING" },
    intro: { type: "STRING" },
    sections: {
      type: "ARRAY",
      items: { type: "OBJECT", properties: { heading: { type: "STRING" }, body: { type: "STRING" } }, required: ["heading", "body"] },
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
        properties: { month: { type: "STRING" }, theme: { type: "STRING" }, focus: { type: "STRING" }, care: { type: "STRING" } },
        required: ["month", "theme", "focus", "care"],
      },
    },
    closing: { type: "STRING" },
  },
  required: ["title", "intro", "months", "closing"],
};

const RULES = `
Rules you must follow:
- This is traditional Vedic astrology and palmistry, offered for reflection. Never promise or guarantee outcomes, dates, money amounts, marriage, or health results.
- No fear tactics. Never say anything is cursed, doomed or dangerous. Never recommend paid pujas, remedies or gemstones to buy.
- Only use the chart facts given. Never invent planetary placements, yogas or dashas.
- Warm, personal, specific to this person. Address them as "you". Plain everyday language.
- For Hindi, write natural spoken Hindi in Devanagari, not heavy Sanskritised words.`;

function personBlock(report) {
  return `Person: ${report.name}. Born ${report.dob}${report.birth_time_unknown ? " (birth time unknown)" : report.birth_time ? ` at ${report.birth_time}` : ""} in ${report.birth_place}.
Hand type (Samudrik Shastra): ${report.hand_shape}.
${chartSummary(report.chart)}`;
}

const FOCUS = {
  love: "love, relationships and marriage: how they love, what they need from a partner, the kind of partner who suits them, patterns to watch, and how marriage and partnership themes show up (Venus, 7th house, Moon). 5 sections.",
  money: "money and wealth: their natural relationship with money, earning style, saving vs spending tendencies, wealth-building strengths, and practical habits that suit their nature (2nd and 11th houses, Jupiter, Venus). 5 sections.",
  career: "career and purpose: work styles and fields that suit them, leadership vs specialist strengths, how they handle growth and change, and what meaningful work looks like for them (10th house, Sun, Saturn, Mercury). 5 sections.",
};

async function buildPrompt(item, report, input, lang) {
  const L = lang === "hi" ? "Hindi" : "English";
  const base = `${personBlock(report)}\n${RULES}\nWrite in ${L}.`;
  if (FOCUS[item]) {
    return { schema: DEEP_SCHEMA, prompt: `${base}\n\nWrite a detailed personal deep-dive on ${FOCUS[item]} Each section 90-140 words with a clear heading. Intro 2-3 sentences. Closing 2-3 encouraging sentences.` };
  }
  if (item === "forecast_2027") {
    return { schema: FORECAST_SCHEMA, prompt: `${base}\n\nWrite a month-by-month guide for January to December 2027 (all 12 months, month names in ${L}). For each month: a short theme (3-6 words), focus (2-3 sentences on what to lean into across work, relationships and self), and care (1-2 sentences on what to be mindful of, gently). Base it on their Moon sign, Ascendant and planets as general traditional guidance, not exact transit predictions. Intro 2-3 sentences. Closing 2-3 sentences.` };
  }
  if (item === "question") {
    return { schema: DEEP_SCHEMA, prompt: `${base}\n\nThey asked this question: "${input?.question}"\nAnswer it thoughtfully in 3-4 sections (90-140 words each) using their chart and hand type. Title should restate the question briefly. If the question asks for a guaranteed prediction, medical, legal or financial advice, gently say astrology can't promise that and offer reflective guidance instead.` };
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

Write a Kundli Milan compatibility reading for the two of them in 6 sections: what the Guna Milan score means for them (mention the strongest and weakest kootas), emotional bond (compare Moon signs and nakshatras), communication and daily life, love and attraction (Venus, Mars), family and long-term goals, and the Mangal Dosha result explained calmly. Each section 90-140 words. Be balanced and kind: show strengths and areas to work on. Never say the match is bad or doomed.`,
    };
  }
  return null;
}

export async function POST(request) {
  try {
    const { reportId, item, lang: rawLang } = await request.json();
    const lang = rawLang === "hi" ? "hi" : "en";
    if (!reportId || !PRODUCTS[item]?.ai) return NextResponse.json({ error: "Bad request" }, { status: 400 });

    const supabase = getSupabase();
    const { data: purchases } = await supabase
      .from("purchases")
      .select("id, items, content, input")
      .eq("report_id", reportId)
      .eq("paid", true)
      .order("created_at", { ascending: false }); // latest first: a new question or partner gets its own answer

    const purchase = (purchases || []).find((p) => expandItems(p.items).includes(item));
    if (!purchase) return NextResponse.json({ error: "Not purchased" }, { status: 403 });

    const cached = purchase.content?.[item]?.[lang];
    if (cached) return NextResponse.json({ content: cached, facts: purchase.content?.[item]?.facts || null });

    const { data: report } = await supabase
      .from("reports")
      .select("name, dob, birth_time, birth_time_unknown, birth_place, hand_shape, chart")
      .eq("id", reportId)
      .single();
    if (!report) return NextResponse.json({ error: "Report not found" }, { status: 404 });

    const built = await buildPrompt(item, report, purchase.input, lang);
    if (!built) return NextResponse.json({ error: "Unsupported item" }, { status: 400 });

    const result = await callGeminiJSON(built.prompt, built.schema, { timeoutMs: 45000 });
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
