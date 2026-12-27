import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabaseClient";

// Uses one "Reading for someone else" credit to unlock a new report.
// The credit is the purchase id; it can be used exactly once.
export async function POST(request) {
  try {
    const { purchaseId, reportId } = await request.json();
    if (!purchaseId || !reportId) return NextResponse.json({ ok: false, error: "Missing details" }, { status: 400 });
    const supabase = getSupabase();

    const { data: purchase } = await supabase
      .from("purchases")
      .select("id, items, paid, content, report_id")
      .eq("id", purchaseId)
      .maybeSingle();
    if (!purchase || !purchase.paid || !purchase.items.includes("second_person")) {
      return NextResponse.json({ ok: false, error: "This gift link is not valid." }, { status: 400 });
    }
    if (purchase.report_id === reportId) return NextResponse.json({ ok: false, error: "This link is for someone else's reading." }, { status: 400 });
    if (purchase.content?.redeemed_report_id) {
      const same = purchase.content.redeemed_report_id === reportId;
      return NextResponse.json({ ok: same, error: same ? undefined : "This gift link has already been used." }, { status: same ? 200 : 400 });
    }

    // Claim only if still unclaimed, so two tabs can't use one credit twice.
    const { data: claimed } = await supabase
      .from("purchases")
      .update({ content: { ...(purchase.content || {}), redeemed_report_id: reportId, redeemed_at: new Date().toISOString() } })
      .eq("id", purchaseId)
      .is("content->redeemed_report_id", null)
      .select("id");
    if (!claimed?.length) return NextResponse.json({ ok: false, error: "This gift link has already been used." }, { status: 400 });

    const { error } = await supabase.from("reports").update({ paid: true }).eq("id", reportId);
    if (error) return NextResponse.json({ ok: false, error: "Could not unlock" }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("redeem failed:", err);
    return NextResponse.json({ ok: false, error: "Unexpected error" }, { status: 500 });
  }
}
