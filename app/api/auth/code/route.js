import crypto from "crypto";
import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabaseClient";
import { cleanEmail, okEmail, sameSite, sign } from "@/lib/session";

// Emails a 6-digit login code. The limits stop someone from flooding an inbox
// or using up the day's emails, which paid reports also need.
const PER_EMAIL_HOUR = 5, PER_IP_HOUR = 10, ALL_DAY = 60, WAIT_SECONDS = 45;

export async function POST(request) {
  if (!sameSite(request)) return NextResponse.json({ error: "failed" }, { status: 403 });
  try {
    const body = await request.json();
    const lang = body.lang === "hi" ? "hi" : "en";
    const email = cleanEmail(body.email);
    if (!okEmail(email)) return NextResponse.json({ error: "email" }, { status: 400 });

    const db = getSupabase();
    const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "none";
    const ip_hash = sign("ip:" + ip);
    const ago = (ms) => new Date(Date.now() - ms).toISOString();
    const count = (q) => q.then(({ count: n, error }) => { if (error) throw error; return n || 0; });
    const rows = () => db.from("login_codes").select("id", { count: "exact", head: true });
    const [recent, hour, fromIp, day] = await Promise.all([
      count(rows().eq("email", email).gte("created_at", ago(WAIT_SECONDS * 1000))),
      count(rows().eq("email", email).gte("created_at", ago(3600000))),
      count(rows().eq("ip_hash", ip_hash).gte("created_at", ago(3600000))),
      count(rows().gte("created_at", ago(86400000))),
    ]);
    if (recent) return NextResponse.json({ error: "wait" }, { status: 429 });
    if (hour >= PER_EMAIL_HOUR || fromIp >= PER_IP_HOUR) return NextResponse.json({ error: "many" }, { status: 429 });
    if (day >= ALL_DAY) {
      console.error("Login codes: daily limit reached");
      return NextResponse.json({ error: "failed" }, { status: 503 });
    }

    const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
    const { data: row, error } = await db.from("login_codes")
      .insert({ email, ip_hash, code_hash: sign(`code:${email}:${code}`), expires_at: new Date(Date.now() + 600000).toISOString() })
      .select("id").single();
    if (error) throw error;

    const hi = lang === "hi";
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      cache: "no-store",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Palmara <hello@palmara.in>",
        to: [email],
        subject: hi ? `${code} आपका Palmara लॉगिन कोड है` : `${code} is your Palmara login code`,
        html: `<div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#2B1B12;"><h2 style="color:#7A1220;font-family:Georgia,serif;">Palmara</h2><p>${hi ? "आपका लॉगिन कोड:" : "Your login code:"}</p><p style="font-size:32px;font-weight:bold;letter-spacing:6px;margin:12px 0;">${code}</p><p>${hi ? "यह 10 मिनट तक चलेगा। इसे किसी को न बताएँ। अगर आपने कोड नहीं माँगा था, तो इस ईमेल को छोड़ दें।" : "It works for 10 minutes. Don't share it with anyone. If you didn't ask for this code, ignore this email."}</p></div>`,
      }),
    });
    if (!res.ok) {
      console.error("Login code email failed:", res.status);
      await db.from("login_codes").update({ used: true }).eq("id", row.id);
      return NextResponse.json({ error: "failed" }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Login code failed:", err);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
