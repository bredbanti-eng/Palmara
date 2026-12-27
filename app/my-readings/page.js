"use client";

import { useState } from "react";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import { useLang } from "../components/LangProvider";

// No logins: every purchase lives on a private report link we email. This
// page re-sends those links to the email address they bought with.
const T = {
  en: {
    title: "Find my readings",
    sub: "Enter the email you used when buying. We'll email you the links to all your readings, question packs and monthly forecasts.",
    email: "Your email",
    send: "Email my links",
    sending: "Sending…",
    done: "If we have readings for this email, the links are on their way. Please check your inbox and spam folder.",
    bad: "Please enter a valid email.",
  },
  hi: {
    title: "मेरी रीडिंग खोजें",
    sub: "वह ईमेल डालें जो आपने ख़रीदते समय दिया था। हम आपकी सभी रीडिंग, सवाल पैक और मासिक भविष्यफल के लिंक ईमेल कर देंगे।",
    email: "आपका ईमेल",
    send: "मेरे लिंक ईमेल करें",
    sending: "भेजा जा रहा है…",
    done: "अगर इस ईमेल पर कोई रीडिंग है, तो लिंक भेज दिए गए हैं। कृपया इनबॉक्स और स्पैम फ़ोल्डर देखें।",
    bad: "कृपया सही ईमेल डालें।",
  },
};

export default function MyReadings() {
  const { lang: site } = useLang();
  const lang = site === "hi" ? "hi" : "en";
  const t = T[lang];
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle");
  async function submit(e) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setState("bad");
    setState("sending");
    try {
      await fetch("/api/my-links", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, lang }) });
    } catch {}
    setState("done");
  }
  return (
    <div className="theme-dark" style={{ minHeight: "100vh" }}>
      <SiteHeader />
      <main className="wrap wrap-narrow buy">
        <div className="fr">
          <header className="fr-cover" style={{ padding: "40px 18px" }}>
            <div className="fr-cover-in">
              <div className="fr-brand">Palmara</div>
              <h1 style={{ fontSize: "clamp(28px,7vw,42px)" }}>{t.title}</h1>
              <div className="fr-born" style={{ maxWidth: 460, margin: "10px auto 0" }}>{t.sub}</div>
            </div>
          </header>
          <form className="fr-card buy-form" onSubmit={submit}>
            <label className="buy-field">
              <span>{t.email}</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            {state === "bad" && <p className="buy-msg">{t.bad}</p>}
            {state === "done" ? (
              <p className="fr-center" style={{ color: "var(--g)" }}>{t.done}</p>
            ) : (
              <button type="submit" className="lx-btn buy-pay" disabled={state === "sending"}>
                {state === "sending" ? t.sending : t.send}
              </button>
            )}
          </form>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
