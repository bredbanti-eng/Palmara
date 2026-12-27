import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { getSupabase } from "@/lib/supabaseClient";
import { PRODUCTS, priceOrder, expandItems } from "@/lib/products";

// Creates a Razorpay order for the reading (+ add-ons / bundle) or for one
// post-payment extra. The amount is always computed here from
// lib/products.js; whatever the browser sends as a price is ignored.
export async function POST(request) {
  try {
    const body = await request.json();
    // Older clients sent { amountInRupees, receiptId, addonMantra }.
    const reportId = body.reportId || body.receiptId;
    const items = body.items || ["reading", ...(body.addonMantra ? ["mantra"] : [])];
    const context = body.context || "checkout";
    const input = body.input || null;

    if (!reportId) return NextResponse.json({ error: "Missing reportId" }, { status: 400 });

    const priced = priceOrder(items, context);
    if (!priced.ok) return NextResponse.json({ error: priced.error }, { status: 400 });

    const supabase = getSupabase();
    const { data: report, error: reportErr } = await supabase.from("reports").select("id, paid, addon_mantra, kind").eq("id", reportId).single();
    if (reportErr || !report) return NextResponse.json({ error: "Report not found" }, { status: 404 });

    if (context === "upsell" || context === "standalone") {
      if (context === "standalone" && report.kind !== "chart") return NextResponse.json({ error: "Bad order" }, { status: 400 });
      if (context === "upsell" && !report.paid) {
        // birth-details-only customers can add more extras once they've bought one
        const { count } = await supabase.from("purchases").select("id", { count: "exact", head: true }).eq("report_id", reportId).eq("paid", true);
        if (report.kind !== "chart" || !count) return NextResponse.json({ error: "Unlock the reading first" }, { status: 400 });
        if (priced.items[0] === "audio") return NextResponse.json({ error: "Audio needs the full reading" }, { status: 400 });
      }
      const item = priced.items[0];
      if (!PRODUCTS[item].repeatable) {
        const { data: prev } = await supabase.from("purchases").select("items").eq("report_id", reportId).eq("paid", true);
        const ownedNow = new Set(expandItems((prev || []).flatMap((p) => p.items)));
        if (report.addon_mantra) ownedNow.add("mantra");
        if (expandItems([item]).every((x) => ownedNow.has(x))) return NextResponse.json({ error: "You already have this" }, { status: 400 });
      }
      if (item === "milan") {
        const p = input?.partner;
        if (!p?.name || !p?.dob || !p?.birthPlace) return NextResponse.json({ error: "Partner details missing" }, { status: 400 });
      }
      if (item === "question") {
        const q = (input?.question || "").trim();
        if (q.length < 5 || q.length > 500) return NextResponse.json({ error: "Question must be 5–500 characters" }, { status: 400 });
        input.question = q;
      }
    }

    const { data: purchase, error: insErr } = await supabase
      .from("purchases")
      .insert({ report_id: reportId, items: priced.items, amount_inr: priced.amount, input })
      .select("id")
      .single();
    if (insErr) {
      console.error("purchase insert failed:", insErr);
      return NextResponse.json({ error: "Could not create order" }, { status: 500 });
    }

    const razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
    const order = await razorpay.orders.create({
      amount: priced.amount * 100, // paise
      currency: "INR",
      receipt: purchase.id,
      notes: { reportId, items: priced.items.join(",") },
    });

    await supabase.from("purchases").update({ razorpay_order_id: order.id }).eq("id", purchase.id);

    // The reading's own order id stays on the report row too, so the existing
    // webhook path and the email's Mantra link keep working.
    if (context === "checkout") {
      await supabase
        .from("reports")
        .update({ razorpay_order_id: order.id, addon_mantra: expandItems(priced.items).includes("mantra") })
        .eq("id", reportId);
    }

    return NextResponse.json({ order, keyId: process.env.RAZORPAY_KEY_ID, purchaseId: purchase.id, amount: priced.amount });
  } catch (err) {
    console.error("Razorpay order creation failed:", err);
    return NextResponse.json({ error: "Could not create order" }, { status: 500 });
  }
}
