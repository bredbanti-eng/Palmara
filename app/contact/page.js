"use client";

import { useState } from "react";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import { useLang } from "../components/LangProvider";
import { SOCIAL } from "@/lib/social";

const EMAIL = "hello@palmara.in";

const T = {
  en: {
    title: "Contact us",
    lead: "Questions about your reading, a payment, or anything else? Write to us and we'll get back to you.",
    email: "Email",
    copy: "Copy email",
    copied: "Copied ✓",
    open: "Open in email app",
    social: "Or message us on",
    note: "For payment issues, please include your registered email and the Razorpay payment ID (starts with \"pay_\").",
  },
  hi: {
    title: "संपर्क करें",
    lead: "अपनी रीडिंग, भुगतान या किसी और बात के बारे में सवाल है? हमें लिखें, हम आपको जवाब देंगे।",
    email: "ईमेल",
    copy: "ईमेल कॉपी करें",
    copied: "कॉपी हो गया ✓",
    open: "ईमेल ऐप में खोलें",
    social: "या हमें यहाँ मैसेज करें",
    note: "भुगतान से जुड़ी समस्या के लिए अपना रजिस्टर्ड ईमेल और Razorpay पेमेंट ID (\"pay_\" से शुरू) ज़रूर लिखें।",
  },
};

export default function ContactPage() {
  const { lang } = useLang();
  const t = T[lang] || T.en;
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      const el = document.createElement("textarea");
      el.value = EMAIL;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      el.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <div className="theme-dark legal-page">
      <SiteHeader />
      <main className="wrap wrap-narrow legal contact">
        <h1>{t.title}</h1>
        <p>{t.lead}</p>
        <div className="contact-card">
          <span className="contact-label">{t.email}</span>
          <a className="contact-email" href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <div className="contact-actions">
            <button type="button" className="lx-btn" onClick={copy}>{copied ? t.copied : t.copy}</button>
            <a className="lx-link" href={`mailto:${EMAIL}`}>{t.open}</a>
          </div>
        </div>
        <p className="contact-social-label">{t.social}</p>
        <div className="contact-social">
          {SOCIAL.map((s) => (
            <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>
          ))}
        </div>
        <p className="updated">{t.note}</p>
      </main>
      <SiteFooter />
    </div>
  );
}
