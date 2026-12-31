"use client";

import Link from "next/link";
import AccountLink from "./AccountLink";
import ReadingsMenu from "./ReadingsMenu";
import { useLang } from "./LangProvider";

export default function SiteHeader() {
  const { lang, setLang, tr } = useLang();
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Link href="/" className="wordmark">
          {tr("brand")}
        </Link>
        <ReadingsMenu />
        <AccountLink />
        <div className="lang-toggle" role="group" aria-label="Language">
          <button
            type="button"
            className={lang === "en" ? "active" : ""}
            aria-pressed={lang === "en"}
            onClick={() => setLang("en")}
          >
            <span className="lg-long">English</span><span className="lg-short" aria-hidden="true">EN</span>
          </button>
          <button
            type="button"
            className={lang === "hi" ? "active" : ""}
            aria-pressed={lang === "hi"}
            onClick={() => setLang("hi")}
          >
            <span className="lg-long">हिंदी</span><span className="lg-short" aria-hidden="true">हिं</span>
          </button>
        </div>
      </div>
    </header>
  );
}
