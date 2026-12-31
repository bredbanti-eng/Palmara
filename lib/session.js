// Server only. A login is a signed cookie holding the account id, so nobody
// can make or change one without the server's secret.
import crypto from "crypto";
import { cookies } from "next/headers";
import { getSupabase } from "./supabaseClient";

const NAME = "pm_session";
const DAYS = 60;

function secret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error("No secret for logins");
  return crypto.createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY).update("palmara-login-v1").digest("hex");
}

export const sign = (text) => crypto.createHmac("sha256", secret()).update(text).digest("base64url");
export function same(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
export const cleanEmail = (v) => String(v || "").trim().toLowerCase().slice(0, 120);
export const okEmail = (e) => /^[^\s@,<>"]+@[^\s@,<>"]+\.[^\s@,<>"]+$/.test(e);

// Blocks other websites from sending these requests on someone's behalf.
export function sameSite(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

const base = () => ({ path: "/", sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: DAYS * 86400 });

// Finds or creates the account for a proven email address and logs it in.
export async function logIn(response, { email, name = null, lang = "en" }) {
  const db = getSupabase();
  const { data: old } = await db.from("accounts").select("id").eq("email", email).maybeSingle();
  let id = old?.id;
  if (id) {
    await db.from("accounts").update({ last_login_at: new Date().toISOString() }).eq("id", id);
  } else {
    const { data, error } = await db.from("accounts").upsert({ email, name, language: lang }, { onConflict: "email" }).select("id").single();
    if (error) throw error;
    id = data.id;
  }
  const body = Buffer.from(JSON.stringify({ a: id, e: Date.now() + DAYS * 86400000 })).toString("base64url");
  response.cookies.set(NAME, `${body}.${sign("session:" + body)}`, { ...base(), httpOnly: true });
  // Only tells the page that someone is logged in. It opens nothing.
  response.cookies.set("pm_in", "1", base());
  return response;
}

export function logOut(response) {
  response.cookies.set(NAME, "", { ...base(), httpOnly: true, maxAge: 0 });
  response.cookies.set("pm_in", "", { ...base(), maxAge: 0 });
  return response;
}

export async function currentAccount() {
  const [body, mac] = (cookies().get(NAME)?.value || "").split(".");
  if (!body || !mac || !same(mac, sign("session:" + body))) return null;
  try {
    const { a, e } = JSON.parse(Buffer.from(body, "base64url").toString());
    if (!a || e < Date.now()) return null;
    const { data } = await getSupabase().from("accounts").select("*").eq("id", a).maybeSingle();
    return data || null;
  } catch {
    return null;
  }
}
