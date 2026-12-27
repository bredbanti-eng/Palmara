import { expandItems, PRODUCTS } from "./products";
import { sendReportEmail } from "./sendReportEmail";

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

  const firstTime = !purchase.paid;
  if (!purchase.paid) {
    await supabase
      .from("purchases")
      .update({ paid: true, paid_at: new Date().toISOString(), ...(paymentId ? { razorpay_payment_id: paymentId } : {}) })
      .eq("id", purchase.id);
  }

  // 12-month forecast: start the clock at payment
  if (firstTime && purchase.items.includes("monthly_year")) {
    const until = new Date();
    until.setFullYear(until.getFullYear() + 1);
    const { data: cur } = await supabase.from("purchases").select("content").eq("id", purchase.id).single();
    await supabase.from("purchases").update({ content: { ...(cur?.content || {}), validUntil: until.toISOString() } }).eq("id", purchase.id);
  }

  const unlocked = expandItems(purchase.items);
  if (unlocked.includes("reading")) {
    await supabase
      .from("reports")
      .update({ paid: true, razorpay_order_id: orderId, ...(unlocked.includes("mantra") ? { addon_mantra: true } : {}) })
      .eq("id", purchase.report_id);
  }
  // Birth-details-only purchases get an email with their link right away
  // (once, on the first paid transition, whichever of verify/webhook wins).
  if (firstTime) {
    const { data: report } = await supabase.from("reports").select("kind, email, name, language").eq("id", purchase.report_id).single();
    if (report?.kind === "chart" && report.email) {
      const lang = report.language === "hi" ? "hi" : "en";
      await sendReportEmail({
        to: report.email,
        name: report.name,
        lang,
        reportId: purchase.report_id,
        productName: PRODUCTS[purchase.items[0]]?.title?.[lang],
      }).catch((e) => console.error("purchase email failed:", e));
    }
  }
  return { ...purchase, unlocked };
}
