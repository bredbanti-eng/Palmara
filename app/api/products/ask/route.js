import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabaseClient";
import { PRODUCTS } from "@/lib/products";

// Uses one question-pack credit: records the question as a paid "question"
// purchase (amount 0), which the normal answer writer then answers.
export async function POST(request) {
  try {
    const { reportId, question } = await request.json();
    const q = String(question || "").trim();
    if (!reportId || q.length < 5 || q.length > 500) return NextResponse.json({ error: "Question must be 5–500 characters" }, { status: 400 });
    const supabase = getSupabase();
    const { data: packs } = await supabase
      .from("purchases")
      .select("id, content")
      .eq("report_id", reportId)
      .eq("paid", true)
      .contains("items", ["qpack3"])
      .order("created_at", { ascending: true });
    const pack = (packs || []).find((p) => (p.content?.used || 0) < PRODUCTS.qpack3.credits);
    if (!pack) return NextResponse.json({ error: "No questions left" }, { status: 403 });

    const used = (pack.content?.used || 0) + 1;
    await supabase.from("purchases").update({ content: { ...(pack.content || {}), used } }).eq("id", pack.id);

    const { data: qp, error } = await supabase
      .from("purchases")
      .insert({ report_id: reportId, items: ["question"], amount_inr: 0, paid: true, paid_at: new Date().toISOString(), input: { question: q, fromPack: pack.id } })
      .select("id")
      .single();
    if (error) return NextResponse.json({ error: "Could not save question" }, { status: 500 });
    return NextResponse.json({ purchaseId: qp.id, left: PRODUCTS.qpack3.credits - used });
  } catch (err) {
    console.error("ask failed:", err);
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}
