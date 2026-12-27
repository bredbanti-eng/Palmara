import { expandItems } from "./products";

// Marks the purchase for a Razorpay order as paid (idempotent) and, if it
// contains the reading, unlocks the report. Shared by the client-side
// verify route and the Razorpay webhook.
export async function markPurchasePaid(supabase, orderId, paymentId) {
  const { data: purchase } = await supabase
    .from("purchases")
    .select("id, report_id, items, paid")
    .eq("razorpay_order_id", orderId)
    .maybeSingle();

  if (!purchase) return null;

  if (!purchase.paid) {
    await supabase
      .from("purchases")
      .update({ paid: true, paid_at: new Date().toISOString(), ...(paymentId ? { razorpay_payment_id: paymentId } : {}) })
      .eq("id", purchase.id);
  }

  const unlocked = expandItems(purchase.items);
  if (unlocked.includes("reading")) {
    await supabase
      .from("reports")
      .update({ paid: true, razorpay_order_id: orderId, ...(unlocked.includes("mantra") ? { addon_mantra: true } : {}) })
      .eq("id", purchase.report_id);
  }
  return { ...purchase, unlocked };
}
