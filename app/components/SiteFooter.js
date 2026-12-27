"use client";

import Link from "next/link";
import { useLang } from "./LangProvider";
import { SOCIAL } from "@/lib/social";

const GLYPH = {
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  youtube: (
    <>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="M10.2 9.3v5.4l4.6-2.7z" fill="currentColor" stroke="none" />
    </>
  ),
  facebook: <path d="M14 8.5h2.5V5H14c-2.2 0-3.8 1.7-3.8 3.9V11H8v3.4h2.2V21h3.5v-6.6h2.6l.4-3.4h-3V9.4c0-.5.4-.9.9-.9z" fill="currentColor" stroke="none" />,
  x: <path d="M4 4l6.8 9.1L4.3 20h1.6l5.6-6 4.5 6H20l-7.1-9.6L19 4h-1.6l-5.2 5.6L8 4z" fill="currentColor" stroke="none" />,
};

export default function SiteFooter({ creators = false }) {
  const { lang, tr } = useLang();
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-top">
          <nav className="footer-links" aria-label="Footer">
            {creators && (
              <>
                <Link href="/creators">{lang === "hi" ? "रील आइडिया" : "Reel ideas"}</Link>
                <Link href="/creators/terms">{lang === "hi" ? "क्रिएटर की शर्तें" : "Creator terms"}</Link>
                <Link href="/sample-report">{lang === "hi" ? "सैंपल रिपोर्ट" : "Sample report"}</Link>
              </>
            )}
            <Link href="/blog">{lang === "hi" ? "ब्लॉग" : "Blog"}</Link>
            <Link href="/about">{lang === "hi" ? "हमारे बारे में" : "About"}</Link>
            <Link href="/terms">{lang === "hi" ? "नियम एवं शर्तें" : "Terms & Conditions"}</Link>
            <Link href="/privacy">{lang === "hi" ? "गोपनीयता नीति" : "Privacy Policy"}</Link>
            <Link href="/refund">{lang === "hi" ? "धनवापसी नीति" : "Refund Policy"}</Link>
            <Link href="/contact">{tr("nav_contact")}</Link>
            <Link href="/my-readings">{lang === "hi" ? "मेरी रीडिंग" : "My readings"}</Link>
          </nav>
          <div className="footer-social">
            {SOCIAL.map((s) => (
              <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label}>
                <svg viewBox="0 0 24 24" aria-hidden="true">{GLYPH[s.id]}</svg>
              </a>
            ))}
          </div>
        </div>
        <span className="copyright">© 2026 {tr("brand")}</span>
      </div>
    </footer>
  );
}
