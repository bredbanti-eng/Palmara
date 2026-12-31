import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabaseClient";
import { currentAccount, sameSite } from "@/lib/session";
import { PRODUCTS } from "@/lib/products";

export const dynamic = "force-dynamic";
const json = (body, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

// Reports keep "07:30 AM". The form needs "07:30".
function to24(v) {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i.exec(v || "");
  if (!m) return "";
  let h = Number(m[1]);
  if (m[3]) h = (h % 12) + (/pm/i.test(m[3]) ? 12 : 0);
  return `${String(h).padStart(2, "0")}:${m[2]}`;
}

export async function GET() {
  const google = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  try {
    const me = await currentAccount();
    if (!me) return json({ account: null, google });
    const db = getSupabase();
    // _ and % are wildcards in this kind of search, so they are escaped.
    const { data: reports, error } = await db.from("reports")
      .select("id, name, email, dob, birth_time, birth_time_unknown, birth_place, created_at, paid, kind")
      .ilike("email", me.email.replace(/[\\%_]/g, "\\$&")).order("created_at", { ascending: false }).limit(100);
    if (error) throw error;
    const ids = reports.map((r) => r.id);
    const { data: buys, error: e2 } = ids.length
      ? await db.from("purchases").select("report_id, items").in("report_id", ids).eq("paid", true)
      : { data: [] };
    if (e2) throw e2;
    const readings = reports
      .map((r) => ({ r, items: [...new Set(buys.filter((b) => b.report_id === r.id).flatMap((b) => b.items))] }))
      .filter(({ r, items }) => r.paid || items.length)
      .map(({ r, items }) => {
        if (r.paid && r.kind !== "chart" && !items.includes("reading") && !items.some((i) => PRODUCTS[i]?.includes?.includes("reading"))) items.unshift("reading");
        return { id: r.id, name: r.name, date: r.created_at, titles: items.map((i) => PRODUCTS[i]?.title).filter(Boolean) };
      });
    const last = reports[0];
    const saved = !!me.dob;
    const from = saved ? me : last;
    return json({
      google,
      account: {
        email: me.email,
        saved,
        name: me.name || last?.name || "",
        dob: from?.dob || "",
        time: from?.birth_time_unknown ? "" : to24(from?.birth_time),
        place: from?.birth_place || "",
      },
      readings,
    });
  } catch (err) {
    console.error("Account failed:", err);
    return json({ error: "failed", google }, 500);
  }
}

export async function PATCH(request) {
  if (!sameSite(request)) return json({ error: "failed" }, 403);
  try {
    const me = await currentAccount();
    if (!me) return json({ error: "login" }, 401);
    const b = await request.json();
    const name = String(b.name || "").trim().slice(0, 80);
    const place = String(b.place || "").trim().slice(0, 120);
    const day = /^\d{4}-\d{2}-\d{2}$/.test(b.dob || "") && !Number.isNaN(Date.parse(b.dob)) && new Date(b.dob) < new Date();
    const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(b.time || "") ? b.time : null;
    if (!name || !place || !day) return json({ error: "fill" }, 400);
    const { error } = await getSupabase().from("accounts")
      .update({ name, dob: b.dob, birth_time: time, birth_time_unknown: !time, birth_place: place, language: b.lang === "hi" ? "hi" : "en" }).eq("id", me.id);
    if (error) throw error;
    return json({ ok: true });
  } catch (err) {
    console.error("Account save failed:", err);
    return json({ error: "failed" }, 500);
  }
}
