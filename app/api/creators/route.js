import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabaseClient";

export const dynamic = "force-dynamic";
const noStore = { headers: { "Cache-Control": "no-store" } };

// Returns the script library, but only for an active access code.
export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const code = String(body.code || "").trim().toUpperCase();
    if (!/^[A-Z0-9-]{8,40}$/.test(code)) return denied();
    const db = getSupabase();
    const { data: creator, error } = await db
      .from("creator_codes").select("name, link, dashboard").eq("code", code).eq("active", true).maybeSingle();
    if (error) throw error;
    if (!creator) return denied();
    const { data: rows, error: scriptsError } = await db
      .from("creator_scripts").select("id, data").eq("active", true).order("sort");
    if (scriptsError) throw scriptsError;
    return NextResponse.json({ creator, scripts: rows.map((r) => ({ id: r.id, ...r.data })) }, noStore);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500, ...noStore });
  }
}

async function denied() {
  await new Promise((r) => setTimeout(r, 800)); // slows down guessing
  return NextResponse.json({ error: "That code didn't work. Please check it and try again." }, { status: 401, ...noStore });
}
