import crypto from "crypto";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Sends the person to Google. The random value comes back with them, so a
// login that didn't start here is refused.
export async function GET(request) {
  const origin = request.nextUrl.origin;
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) return NextResponse.redirect(`${origin}/account?login=failed`);
  const state = crypto.randomBytes(24).toString("base64url");
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: `${origin}/api/auth/google/callback`,
    response_type: "code",
    scope: "openid email profile",
    prompt: "select_account",
    state,
  });
  const res = NextResponse.redirect(url);
  const lang = request.nextUrl.searchParams.get("lang") === "hi" ? "hi" : "en";
  res.cookies.set("pm_google", `${state}.${lang}`, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/api/auth/google", maxAge: 600 });
  return res;
}
