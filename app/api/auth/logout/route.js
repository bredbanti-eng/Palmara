import { NextResponse } from "next/server";
import { logOut, sameSite } from "@/lib/session";

export async function POST(request) {
  if (!sameSite(request)) return NextResponse.json({ error: "failed" }, { status: 403 });
  return logOut(NextResponse.json({ ok: true }));
}
