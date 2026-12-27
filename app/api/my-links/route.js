import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabaseClient";

// "Find my readings": emails every paid report link for an address. The
// response is the same whether or not we found anything, so it can't be
// used to check who has bought from us.
export async function POST(request) {
  try {
    const { email, lang: rawLang } = await request.json();
    const lang = rawLang === "hi" ? "hi" : "en";
    const e = String(email || "").trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(e)) return NextResponse.json({ error: "bad email" }, { status: 400 });
    const supabase = getSupabase();
    const { data: reports } = await supabase.from("reports").select("id, name, created_at, paid, kind").ilike("email", e).order("created_at", { ascending: false }).limit(20);
    const ids = (reports || []).map((r) => r.id);
    let paidIds = new Set((reports || []).filter((r) => r.paid).map((r) => r.id));
    if (ids.length) {
      const { data: ps } = await supabase.from("purchases").select("report_id").in("report_id", ids).eq("paid", true);
      (ps || []).forEach((p) => paidIds.add(p.report_id));
    }
    const list = (reports || []).filter((r) => paidIds.has(r.id));
    if (list.length) {
      const site = process.env.NEXT_PUBLIC_SITE_URL || "https://palmara.in";
      const items = list
        .map((r) => `<li style="margin-bottom:8px;"><a href="${site}/report/${r.id}" style="color:#7A1220;font-weight:bold;">${(r.name || "Reading").replace(/</g, "&lt;")}</a> · ${new Date(r.created_at).toLocaleDateString("en-IN")}</li>`)
        .join("");
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: "Palmara <hello@palmara.in>",
          to: [e],
          subject: lang === "hi" ? "आपकी Palmara रीडिंग के लिंक" : "Your Palmara reading links",
          html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#2B1B12;"><h2 style="color:#7A1220;font-family:Georgia,serif;">Palmara</h2><p>${lang === "hi" ? "ये रहे आपकी रीडिंग के लिंक:" : "Here are your reading links:"}</p><ul>${items}</ul></div>`,
        }),
      }).catch(() => {});
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ ok: true });
  }
}
