import { NextResponse } from "next/server";
import { cleanEmail, logIn, okEmail, same } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { origin, searchParams } = request.nextUrl;
  const done = (res) => {
    res.cookies.set("pm_google", "", { path: "/api/auth/google", maxAge: 0 });
    return res;
  };
  const fail = () => done(NextResponse.redirect(`${origin}/account?login=failed`));
  try {
    const [state, lang] = (request.cookies.get("pm_google")?.value || "").split(".");
    const code = searchParams.get("code");
    if (!code || !state || !same(state, searchParams.get("state") || "")) return fail();

    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });
    const { id_token } = await res.json();
    if (!res.ok || !id_token) return fail();
    // This comes straight from Google over a secure connection.
    const who = JSON.parse(Buffer.from(id_token.split(".")[1], "base64url").toString());
    const email = cleanEmail(who.email);
    const fromGoogle = who.iss === "https://accounts.google.com" || who.iss === "accounts.google.com";
    if (!fromGoogle || who.aud !== process.env.GOOGLE_CLIENT_ID || who.exp * 1000 < Date.now() || who.email_verified !== true || !okEmail(email)) return fail();

    return done(await logIn(NextResponse.redirect(`${origin}/account`), { email, name: String(who.given_name || who.name || "").slice(0, 80) || null, lang }));
  } catch (err) {
    console.error("Google login failed:", err);
    return fail();
  }
}
