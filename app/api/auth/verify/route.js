import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabaseClient";
import { cleanEmail, logIn, same, sameSite, sign } from "@/lib/session";

const TRIES = 5;

export async function POST(request) {
  if (!sameSite(request)) return NextResponse.json({ error: "failed" }, { status: 403 });
  try {
    const body = await request.json();
    const email = cleanEmail(body.email);
    const code = String(body.code || "").replace(/\D/g, "");
    const bad = () => NextResponse.json({ error: "code" }, { status: 400 });
    if (!email || code.length !== 6) return bad();

    const db = getSupabase();
    // Only the newest code works.
    const { data: rows } = await db.from("login_codes").select("id, code_hash, attempts, used, expires_at")
      .eq("email", email).order("created_at", { ascending: false }).limit(1);
    const row = rows?.[0];
    if (!row || row.used || row.attempts >= TRIES || new Date(row.expires_at) < new Date()) return bad();

    // Count the try first. If two arrive together, only one is accepted.
    const right = same(row.code_hash, sign(`code:${email}:${code}`));
    const { data: took } = await db.from("login_codes").update({ attempts: row.attempts + 1, used: right })
      .eq("id", row.id).eq("attempts", row.attempts).eq("used", false).select("id");
    if (!right || !took?.length) return bad();

    return await logIn(NextResponse.json({ ok: true }), { email, lang: body.lang === "hi" ? "hi" : "en" });
  } catch (err) {
    console.error("Login check failed:", err);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
