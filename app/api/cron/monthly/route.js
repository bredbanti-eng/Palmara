import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabaseClient";
import { writeMonthlyForecast, monthKey, monthLabel } from "@/lib/monthlyForecast";

export const maxDuration = 120;
export const dynamic = "force-dynamic";

// Daily (vercel.json cron). For every active 12-month forecast that hasn't
// been sent this month yet: write the forecast in the customer's language
// and email them the link. Safe to call repeatedly: each subscriber gets
// one email per month (content.sent[YYYY-MM]). A few per run so the job
// fits the time limit; the next day's run picks up the rest.
export async function GET() {
  const supabase = getSupabase();
  const ym = monthKey();
  const { data: subs, error } = await supabase
    .from("purchases")
    .select("id, report_id, content")
    .eq("paid", true)
    .contains("items", ["monthly_year"])
    .limit(500);
  if (error) return NextResponse.json({ ok: false }, { status: 500 });

  const now = new Date();
  const due = (subs || []).filter((s) => !s.content?.sent?.[ym] && (!s.content?.validUntil || new Date(s.content.validUntil) > now)).slice(0, 3);
  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://palmara.in";
  let sent = 0;
  for (const sub of due) {
    try {
      const { data: report } = await supabase.from("reports").select("name, email, language, chart").eq("id", sub.report_id).single();
      if (!report?.email) continue;
      const lang = report.language === "hi" ? "hi" : "en";
      let content = sub.content?.months?.[ym]?.[lang];
      if (!content) content = await writeMonthlyForecast(report, ym, lang);
      if (!content) continue;
      const url = `${site}/report/${sub.report_id}`;
      const label = monthLabel(ym, lang);
      const html = `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;">
        <div style="background:#160709;padding:24px;text-align:center;border-bottom:2px solid #D9A63A;"><h1 style="color:#F6D77A;font-family:Georgia,serif;margin:0;">Palmara</h1></div>
        <div style="padding:24px;color:#2B1B12;">
          <p>${lang === "hi" ? "नमस्ते" : "Hi"} ${report.name || ""},</p>
          <p>${lang === "hi" ? `आपका <b>${label}</b> का भविष्यफल तैयार है।` : `Your forecast for <b>${label}</b> is ready.`}</p>
          <p style="color:#5A4531;">${(content.intro || "").replace(/</g, "&lt;")}</p>
          <p style="margin:24px 0;"><a href="${url}" style="background:#D9A63A;color:#4A0D16;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:bold;">${lang === "hi" ? "पूरा भविष्यफल पढ़ें" : "Read your full forecast"}</a></p>
          <p style="font-size:12px;color:#8A6A3A;">${lang === "hi" ? "वैदिक ज्योतिष विचार की परंपरा है, पक्की भविष्यवाणी नहीं।" : "Vedic astrology is a tradition for reflection, not a guaranteed prediction."}</p>
        </div></div>`;
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: "Palmara <hello@palmara.in>", to: [report.email], subject: lang === "hi" ? `आपका ${label} का भविष्यफल` : `Your ${label} forecast`, html }),
      });
      const { data: fresh } = await supabase.from("purchases").select("content").eq("id", sub.id).single();
      const c = fresh?.content || {};
      const months = { ...(c.months || {}), [ym]: { ...((c.months || {})[ym] || {}), [lang]: content } };
      await supabase.from("purchases").update({ content: { ...c, months, sent: { ...(c.sent || {}), [ym]: res.ok ? new Date().toISOString() : null } } }).eq("id", sub.id);
      if (res.ok) sent++;
    } catch (e) {
      console.error("monthly send failed", sub.id, e);
    }
  }
  return NextResponse.json({ ok: true, month: ym, due: due.length, sent });
}
