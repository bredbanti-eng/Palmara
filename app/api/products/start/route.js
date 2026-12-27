import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabaseClient";
import { computeVedicChart } from "@/lib/vedicChart";
import { STANDALONE } from "@/lib/products";

// Starts a birth-details-only purchase (no palm photo): saves the person
// and their computed chart as a "chart" report, which the order and the
// written extra then attach to.
export async function POST(request) {
  try {
    const { item, person, lang: rawLang } = await request.json();
    const lang = rawLang === "hi" ? "hi" : "en";
    if (!STANDALONE.includes(item)) return NextResponse.json({ error: "Not sold on its own" }, { status: 400 });
    const p = person || {};
    const name = String(p.name || "").trim().slice(0, 80);
    const email = String(p.email || "").trim().slice(0, 120);
    const birthPlace = String(p.birthPlace || "").trim().slice(0, 120);
    if (!name || !/^\S+@\S+\.\S+$/.test(email) || !/^\d{4}-\d{2}-\d{2}$/.test(p.dob || "") || !birthPlace) {
      return NextResponse.json({ error: lang === "hi" ? "कृपया सभी जानकारी सही भरें।" : "Please fill in all details correctly." }, { status: 400 });
    }
    const birthTimeUnknown = !p.birthTime;
    const chart = await computeVedicChart({ dob: p.dob, birthTime: p.birthTime || null, birthTimeUnknown, birthPlace }).catch(() => null);

    const { data, error } = await getSupabase()
      .from("reports")
      .insert({
        kind: "chart",
        name,
        email,
        dob: p.dob,
        birth_time: p.birthTime || null,
        birth_time_unknown: birthTimeUnknown,
        birth_place: birthPlace,
        hand_shape: "none",
        seed: 0,
        language: lang,
        chart,
        paid: false,
      })
      .select("id")
      .single();
    if (error) {
      console.error("start insert failed:", error);
      return NextResponse.json({ error: "Could not start" }, { status: 500 });
    }
    return NextResponse.json({ reportId: data.id });
  } catch (err) {
    console.error("start failed:", err);
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}
