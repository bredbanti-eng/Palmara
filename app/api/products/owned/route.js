import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabaseClient";
import { expandItems } from "@/lib/products";

// What this report's owner has paid for, plus any extras already written.
// The report id works like the existing /report/[id] link: whoever has it
// can see that one report.
export async function GET(request) {
  const reportId = new URL(request.url).searchParams.get("reportId");
  if (!reportId) return NextResponse.json({ error: "Missing reportId" }, { status: 400 });
  try {
    const supabase = getSupabase();
    const [{ data: report }, { data: purchases }] = await Promise.all([
      supabase.from("reports").select("paid, addon_mantra, name, dob, birth_time, birth_time_unknown, birth_place, chart, kind").eq("id", reportId).maybeSingle(),
      supabase.from("purchases").select("id, items, paid, content, input").eq("report_id", reportId).eq("paid", true)
        .order("created_at", { ascending: true }),
    ]);
    if (!report) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const owned = new Set();
    if (report.paid) owned.add("reading");
    if (report.addon_mantra && report.paid) owned.add("mantra");
    const content = {};
    const inputs = {};
    const credits = [];
    const questions = [];
    let qLeft = 0;
    let monthly = null;
    for (const p of purchases || []) {
      if (p.items.includes("second_person")) credits.push({ id: p.id, used: !!p.content?.redeemed_report_id });
      if (p.items.includes("question")) questions.push({ id: p.id, question: p.input?.question || "", answered: !!(p.content?.question?.en || p.content?.question?.hi) });
      if (p.items.includes("qpack3")) qLeft += Math.max(0, 3 - (p.content?.used || 0));
      if (p.items.includes("monthly_year")) monthly = { validUntil: p.content?.validUntil || null, months: Object.keys(p.content?.months || {}).sort().reverse() };
      expandItems(p.items).forEach((id) => {
        owned.add(id);
        delete content[id]; // a newer purchase (new question/partner) replaces the older answer
      });
      Object.assign(content, p.content || {});
      if (p.input) for (const id of p.items) inputs[id] = p.input;
    }
    return NextResponse.json({
      paid: !!report.paid,
      items: [...owned],
      content,
      inputs,
      credits,
      kind: report.kind,
      person: report.paid || owned.size
        ? { name: report.name, dob: report.dob, time: report.birth_time_unknown ? null : report.birth_time, place: report.birth_place, chart: report.chart }
        : null,
    });
  } catch (err) {
    console.error("owned lookup failed:", err);
    return NextResponse.json({ error: "Lookup failed" }, { status: 500 });
  }
}
