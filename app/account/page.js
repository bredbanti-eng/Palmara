"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import { useLang } from "../components/LangProvider";

const T = {
  en: {
    login: "Log in", loginSub: "See all your readings in one place. No password needed.",
    google: "Continue with Google", or: "or", email: "Your email", send: "Email me a code", sending: "Sending…",
    sent: "We sent a 6-digit code to", code: "6-digit code", go: "Log in", checking: "Checking…", again: "Send a new code", change: "Use another email",
    spam: "Can't find it? Check your spam folder.",
    errors: {
      email: "Please enter a valid email.", wait: "Please wait a minute before asking for another code.", many: "Too many codes. Please try again in an hour.",
      code: "That code isn't right, or it has expired. Check it or ask for a new one.", failed: "Something went wrong. Please try again.", google: "Google login didn't work. Try again, or use your email.",
      fill: "Please fill in your name, birth date and birth city.",
    },
    hi: "Hi", mine: "My Palmara", readings: "My readings", none: "No readings yet. When you buy one with this email, it will show here.", open: "Open", browse: "See all readings",
    details: "My birth details", detailsSub: "We fill these in for you when you buy a reading.", name: "Name", dob: "Date of birth", time: "Birth time (leave empty if you don't know)", place: "Birth city or village",
    save: "Save", saving: "Saving…", saved: "Saved.", out: "Log out", as: "Logged in as", load: "Loading…", retry: "Try again",
  },
  hi: {
    login: "लॉगिन करें", loginSub: "आपकी सभी रीडिंग एक ही जगह। पासवर्ड की ज़रूरत नहीं।",
    google: "Google से जारी रखें", or: "या", email: "आपका ईमेल", send: "ईमेल पर कोड भेजें", sending: "भेजा जा रहा है…",
    sent: "हमने 6 अंकों का कोड यहाँ भेजा है:", code: "6 अंकों का कोड", go: "लॉगिन करें", checking: "देखा जा रहा है…", again: "नया कोड भेजें", change: "दूसरा ईमेल इस्तेमाल करें",
    spam: "नहीं मिला? स्पैम फ़ोल्डर देखें।",
    errors: {
      email: "कृपया सही ईमेल डालें।", wait: "नया कोड माँगने से पहले एक मिनट रुकें।", many: "बहुत सारे कोड माँगे गए हैं। एक घंटे बाद फिर कोशिश करें।",
      code: "यह कोड सही नहीं है, या इसका समय निकल गया है। फिर से देखें या नया कोड माँगें।", failed: "कुछ गड़बड़ हुई। कृपया फिर कोशिश करें।", google: "Google से लॉगिन नहीं हुआ। फिर कोशिश करें, या ईमेल इस्तेमाल करें।",
      fill: "कृपया नाम, जन्म तारीख और जन्म का शहर भरें।",
    },
    hi: "नमस्ते", mine: "मेरा पालमारा", readings: "मेरी रीडिंग", none: "अभी कोई रीडिंग नहीं है। इस ईमेल से ख़रीदेंगे, तो यहाँ दिखेगी।", open: "खोलें", browse: "सभी रीडिंग देखें",
    details: "मेरी जन्म जानकारी", detailsSub: "रीडिंग ख़रीदते समय हम इसे आपके लिए भर देंगे।", name: "नाम", dob: "जन्म तारीख", time: "जन्म का समय (पता न हो, तो खाली छोड़ें)", place: "जन्म का शहर या गाँव",
    save: "सेव करें", saving: "सेव हो रहा है…", saved: "सेव हो गया।", out: "लॉगआउट", as: "इस ईमेल से लॉगिन हैं:", load: "लोड हो रहा है…", retry: "फिर कोशिश करें",
  },
};

const post = (url, body, method = "POST") =>
  fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) })
    .then(async (r) => ({ ok: r.ok, ...(await r.json().catch(() => ({}))) }))
    .catch(() => ({ ok: false }));

function Login({ t, lang, google, startError, onDone }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(startError);
  const say = (r) => setErr(t.errors[r.error] ? r.error : "failed");

  async function send(e) {
    e?.preventDefault();
    setErr(""); setBusy(true);
    const r = await post("/api/auth/code", { email, lang });
    setBusy(false);
    if (!r.ok) return say(r);
    setCode(""); setSent(true);
  }
  async function check(e) {
    e.preventDefault();
    setErr(""); setBusy(true);
    const r = await post("/api/auth/verify", { email, code, lang });
    setBusy(false);
    if (!r.ok) return say(r);
    onDone();
  }

  return (
    <div className="fr-card buy-form acct-login">
      <h1>{t.login}</h1>
      <p className="acct-sub">{t.loginSub}</p>
      {google && !sent && (
        <>
          <a className="acct-google" href={`/api/auth/google?lang=${lang}`}>
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <path fill="#EA4335" d="M24 9.500c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z" />
              <path fill="#4285F4" d="M46.980 24.550c0-1.570-.150-3.090-.380-4.550H24v9.020h12.940c-.580 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z" />
              <path fill="#FBBC05" d="M10.530 28.590c-.480-1.450-.760-2.990-.760-4.590s.270-3.140.760-4.590l-7.980-6.190C.920 16.460 0 20.120 0 24c0 3.880.920 7.540 2.560 10.780l7.970-6.190z" />
              <path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z" />
            </svg>
            {t.google}
          </a>
          <p className="acct-or">{t.or}</p>
        </>
      )}
      {!sent ? (
        <form onSubmit={send}>
          <label className="buy-field">
            <span>{t.email}</span>
            <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <button type="submit" className="lx-btn buy-pay" disabled={busy}>{busy ? t.sending : t.send}</button>
        </form>
      ) : (
        <form onSubmit={check}>
          <p className="acct-sub">{t.sent} <b>{email}</b><br />{t.spam}</p>
          <label className="buy-field">
            <span>{t.code}</span>
            <input className="acct-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} required />
          </label>
          <button type="submit" className="lx-btn buy-pay" disabled={busy}>{busy ? t.checking : t.go}</button>
          <div className="acct-row">
            <button type="button" onClick={() => send()} disabled={busy}>{t.again}</button>
            <button type="button" onClick={() => { setSent(false); setErr(""); }}>{t.change}</button>
          </div>
        </form>
      )}
      <p className="buy-msg" aria-live="polite">{err ? t.errors[err] : ""}</p>
    </div>
  );
}

function Home({ t, lang, data }) {
  const a = data.account;
  const [d, setD] = useState({ name: a.name, dob: a.dob, time: a.time, place: a.place });
  const [state, setState] = useState("");
  const set = (k) => (e) => { setD({ ...d, [k]: e.target.value }); setState(""); };
  async function save(e) {
    e.preventDefault();
    setState("saving");
    const r = await post("/api/account", { ...d, lang }, "PATCH");
    setState(r.ok ? "saved" : t.errors[r.error] ? r.error : "failed");
  }
  async function out() {
    const r = await post("/api/auth/logout");
    if (r.ok) window.location.href = "/";
  }
  const day = (v) => new Date(v).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      <div className="acct-top">
        <h1>{a.name ? `${t.hi} ${a.name.split(" ")[0]}` : t.mine}</h1>
        <p className="acct-sub">{t.as} {a.email}</p>
      </div>
      <div className="fr-card">
        <p className="fr-cardt">{t.readings}</p>
        {data.readings.length === 0 && <p className="acct-sub">{t.none}</p>}
        <ul className="acct-list">
          {data.readings.map((r) => (
            <li key={r.id}>
              <Link href={`/report/${r.id}`}>
                <span>
                  <b>{r.titles.map((x) => x[lang]).join(", ") || t.mine}</b>
                  <small>{r.name} · {day(r.date)}</small>
                </span>
                <em>{t.open} →</em>
              </Link>
            </li>
          ))}
        </ul>
        <Link className="acct-more" href="/#readings">{t.browse} →</Link>
      </div>
      <form className="fr-card buy-form" onSubmit={save}>
        <p className="fr-cardt">{t.details}</p>
        <p className="acct-sub">{t.detailsSub}</p>
        <label className="buy-field"><span>{t.name}</span><input value={d.name} onChange={set("name")} autoComplete="name" maxLength={80} required /></label>
        <label className="buy-field"><span>{t.dob}</span><input type="date" value={d.dob} onChange={set("dob")} required /></label>
        <label className="buy-field"><span>{t.time}</span><input type="time" value={d.time} onChange={set("time")} /></label>
        <label className="buy-field"><span>{t.place}</span><input value={d.place} onChange={set("place")} maxLength={120} required /></label>
        <button type="submit" className="lx-btn buy-pay" disabled={state === "saving"}>{state === "saving" ? t.saving : t.save}</button>
        <p className={state === "saved" ? "acct-ok" : "buy-msg"} aria-live="polite">{state === "saved" ? t.saved : t.errors[state] || ""}</p>
      </form>
      <div className="acct-row"><button type="button" onClick={out}>{t.out}</button></div>
    </>
  );
}

export default function AccountPage() {
  const { lang: site } = useLang();
  const lang = site === "hi" ? "hi" : "en";
  const t = T[lang];
  const [data, setData] = useState(null);
  const [startError, setStartError] = useState("");
  const load = useCallback(() => {
    setData(null);
    fetch("/api/account").then((r) => (r.ok ? r.json() : Promise.reject())).then(setData).catch(() => setData({ broken: true }));
  }, []);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("login") === "failed") {
      setStartError("google");
      window.history.replaceState(null, "", "/account");
    }
    load();
  }, [load]);

  return (
    <div className="theme-dark" style={{ minHeight: "100vh" }}>
      <SiteHeader />
      <main className="wrap wrap-narrow buy">
        <div className="fr acct-page">
          {!data && <p className="acct-sub fr-center" style={{ padding: "80px 0" }}>{t.load}</p>}
          {data?.broken && (
            <div className="fr-card fr-center">
              <p className="buy-msg">{t.errors.failed}</p>
              <button type="button" className="lx-btn" onClick={load}>{t.retry}</button>
            </div>
          )}
          {data && !data.broken && (data.account ? <Home t={t} lang={lang} data={data} /> : <Login t={t} lang={lang} google={data.google} startError={startError} onDone={() => { window.dispatchEvent(new Event("pm-login")); load(); }} />)}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
