import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabaseClient";

// Hit once a day (Vercel Cron + cron-job.org) so the free Supabase project
// sees regular database activity and never auto-pauses. Always answers 200
// when the database replied, so cron services don't mark it as failing.
export const dynamic = "force-dynamic";

export async function GET() {
  const { error } = await getSupabase().from("reports").select("id", { head: true, count: "exact" }).limit(1);
  if (error) return NextResponse.json({ ok: false }, { status: 503 });
  return NextResponse.json({ ok: true, at: new Date().toISOString() });
}
