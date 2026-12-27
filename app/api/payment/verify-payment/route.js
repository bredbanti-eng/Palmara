import { NextResponse } from "next/server";
import crypto from "crypto";
import { getSupabase } from "@/lib/supabaseClient";
import { markPurchasePaid } from "@/lib/markPurchasePaid";

// Razorpay's checkout handler hands back an order id, payment id, and a
// signature computed by Razorpay over "orderId|paymentId" with our key
// secret. Recomputing it here is how we confirm the payment really happened.
export async function POST(request) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, reportId } = await request.json();

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !reportId) {
      return NextResponse.json({ verified: false, error: "Missing payment details" }, { status: 400 });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      console.error("Razorpay signature mismatch for report", reportId);
      return NextResponse.json({ verified: false, error: "Signature mismatch" }, { status: 400 });
    }

    const supabase = getSupabase();
    const purchase = await markPurchasePaid(supabase, razorpay_order_id, razorpay_payment_id);

    if (!purchase) {
      // Order created before purchases existed: keep the old behaviour.
      const { error } = await supabase.from("reports").update({ paid: true, razorpay_order_id }).eq("id", reportId);
      if (error) {
        console.error("Supabase update error:", error);
        return NextResponse.json({ verified: false, error: "Could not update report" }, { status: 500 });
      }
      return NextResponse.json({ verified: true, items: ["reading"] });
    }

    if (purchase.report_id !== reportId) {
      console.error("Order/report mismatch", razorpay_order_id, reportId);
      return NextResponse.json({ verified: false, error: "Order does not match report" }, { status: 400 });
    }

    return NextResponse.json({ verified: true, items: purchase.unlocked });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ verified: false, error: "Unexpected error" }, { status: 500 });
  }
}
