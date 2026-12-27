import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabaseClient";
import { callGeminiJSON } from "@/lib/gemini";
import { expandItems } from "@/lib/products";
import { ttsPcm, pcmToWav } from "@/lib/tts";

export const maxDuration = 120;

const SCRIPT_SCHEMA = {
  type: "OBJECT",
  properties: { parts: { type: "ARRAY", items: { type: "STRING" } } },
  required: ["parts"],
};

async function owns(supabase, reportId) {
  const { data } = await supabase.from("purchases").select("items").eq("report_id", reportId).eq("paid", true);
  return expandItems((data || []).flatMap((p) => p.items)).includes("audio");
}

// Audio reading: a ~3-minute spoken version of the paid report, in the
// chosen language. Written once by Gemini, voiced by Gemini TTS, saved to
// Supabase Storage and served by a signed link. If voicing fails, the
// script is still returned so the page can read it aloud with the phone's
// own voice instead of showing an error.
export async function POST(request) {
  try {
    const { reportId, lang: rawLang } = await request.json();
    const lang = rawLang === "hi" ? "hi" : "en";
    if (!reportId) return NextResponse.json({ error: "Missing reportId" }, { status: 400 });

    const supabase = getSupabase();
    if (!(await owns(supabase, reportId))) return NextResponse.json({ error: "Not purchased" }, { status: 403 });

    const path = `${reportId}-${lang}.wav`;
    const signed = await supabase.storage.from("audio").createSignedUrl(path, 60 * 60 * 24 * 7);
    if (signed.data?.signedUrl) return NextResponse.json({ url: signed.data.signedUrl });

    const { data: report } = await supabase
      .from("reports")
      .select("name, sections_en, sections_hi, full_text, full_text_en, audio_script")
      .eq("id", reportId)
      .single();
    if (!report) return NextResponse.json({ error: "Report not found" }, { status: 404 });

    let parts = report.audio_script?.[lang];
    if (!parts) {
      const source = JSON.stringify((lang === "hi" ? report.sections_hi : report.sections_en) || report.full_text_en || report.full_text || "").slice(0, 14000);
      const script = await callGeminiJSON(
        `You are a warm Indian astrologer recording a personal audio message for ${report.name}.
Turn this written palm + Vedic chart reading into a spoken script of about 700 words (around 5 minutes) in ${lang === "hi" ? "natural spoken Hindi (Devanagari, everyday words, not heavy Sanskrit)" : "simple, warm Indian English"}.
Speak directly to them ("you") like a caring elder on a voice note: natural pauses, small asides like "and you know what…", relatable everyday examples. Start by greeting them warmly by name. Cover their nature, love, career and money, and the years ahead, then close with an encouraging line and "— Palmara".
No headings, no lists, no symbols, no emojis: only sentences meant to be heard. Never promise outcomes. Do not add facts that are not in the reading.
Return it split into exactly 3 parts of roughly equal length, each ending at a sentence break.

Reading:
${source}`,
        SCRIPT_SCHEMA,
        { timeoutMs: 45000, generationConfig: { maxOutputTokens: 12000 } }
      );
      if (script?.quotaExceeded) return NextResponse.json({ error: "Busy right now. Please try again in a minute." }, { status: 429 });
      parts = script?.parts?.filter(Boolean);
      if (!parts?.length) return NextResponse.json({ error: "Could not prepare the audio. Please try again." }, { status: 502 });
      await supabase.from("reports").update({ audio_script: { ...(report.audio_script || {}), [lang]: parts } }).eq("id", reportId);
    }

    const style = lang === "hi" ? "Read this in a calm, warm, unhurried Hindi voice:" : "Read this in a calm, warm, unhurried Indian English voice:";
    const pcms = await Promise.all(parts.map((t) => ttsPcm(t, { style })));
    if (pcms.some((p) => !p)) {
      return NextResponse.json({ url: null, script: parts.join(" ") });
    }
    const wav = pcmToWav(Buffer.concat(pcms));
    const up = await supabase.storage.from("audio").upload(path, wav, { contentType: "audio/wav", upsert: true });
    if (up.error) {
      console.error("audio upload failed:", up.error);
      return NextResponse.json({ url: null, script: parts.join(" ") });
    }
    const s2 = await supabase.storage.from("audio").createSignedUrl(path, 60 * 60 * 24 * 7);
    return NextResponse.json({ url: s2.data?.signedUrl || null, script: parts.join(" ") });
  } catch (err) {
    console.error("audio failed:", err);
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}
