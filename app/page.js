"use client";

import { useState } from "react";

import Link from "next/link";
import SiteFooter from "./components/SiteFooter";
import LandingMotion from "./components/LandingMotion";
import AccountLink from "./components/AccountLink";
import ReadingsMenu from "./components/ReadingsMenu";
import HandScroll from "./components/HandScroll";
import { WhyAstrology, KundliSection, InsideReport, HandQuiz, WhyPalmara, Reviews, Faq } from "./components/LandingSections";
import { useLang } from "./components/LangProvider";

// All four are live. Only the palm reading needs a palm photo; the other
// three are bought with birth details alone on their own /buy pages.
const PRODUCTS = [
  { id: "palm", img: "/images/product-palm.webp", live: true, href: "/palm-reading" },
  { id: "match", img: "/images/product-match.webp", live: true, price: 149, href: "/kundli-milan" },
  { id: "forecast", img: "/images/product-forecast.webp", live: true, price: 99, href: "/2027-forecast" },
  { id: "bundle", img: "/images/product-bundle.webp", live: true, price: 199, href: "/love-money-career" },
];

export default function LandingPage() {
  const { lang, setLang, tr } = useLang();
  const [switching, setSwitching] = useState(false);
  function switchLang(next) {
    if (next === lang || switching) return;
    setSwitching(true);
    setTimeout(() => {
      setLang(next);
      requestAnimationFrame(() => requestAnimationFrame(() => setSwitching(false)));
    }, 220);
  }

  return (
    <div className={`lx ${lang === "hi" ? "lx-hi" : ""} ${switching ? "is-switching" : ""}`}>
      <LandingMotion />

      <header className="lx-header">
        <div className="wrap lx-header-inner">
          <Link href="/" className="lx-wordmark" aria-label={tr("brand")}>
            {tr("brand")}
          </Link>
          <ReadingsMenu />
          <AccountLink />
          <div className={`lx-lang ${lang === "hi" ? "is-hi" : ""}`} role="group" aria-label="Language">
            <span className="lx-lang-pill" aria-hidden="true" />
            <button type="button" className={lang === "en" ? "active" : ""} aria-pressed={lang === "en"} onClick={() => switchLang("en")}>
              <span className="lg-long">English</span><span className="lg-short" aria-hidden="true">EN</span>
            </button>
            <button type="button" className={lang === "hi" ? "active" : ""} aria-pressed={lang === "hi"} onClick={() => switchLang("hi")}>
              <span className="lg-long">हिंदी</span><span className="lg-short" aria-hidden="true">हिं</span>
            </button>
          </div>
        </div>
      </header>

      <HandScroll />

      <main>
        {/* READINGS */}
        <section id="readings" className="lx-section">
          <div className="wrap">
            <div className="lx-head" data-reveal>
              <p className="lx-kicker">{tr("services_kicker")}</p>
              <h2 className="lx-h2">{tr("products_heading")}</h2>
            </div>
            <div className="lx-products">
              {PRODUCTS.map((p, i) => {
                const body = (
                  <>
                    <div className="lx-product-img">
                      <img src={p.img} alt="" loading="lazy" width="900" height="675" />
                      <span className={`lx-badge ${p.live ? "is-live" : ""}`}>
                        {p.live ? tr("product_badge_live") : tr("product_badge_soon")}
                      </span>
                    </div>
                    <div className="lx-product-body">
                      <h3>{tr(`product_${p.id}_title`)}</h3>
                      <p>{tr(`product_${p.id}_desc`)}</p>
                      {p.live && p.price ? (
                        <>
                          <div className="lx-price">
                            <span className="now">₹{p.price}</span>
                            <span className="go" aria-hidden="true">→</span>
                          </div>
                          <div className="lx-soon">{tr("product_addon_note")}</div>
                        </>
                      ) : p.live ? (
                        <div className="lx-price">
                          <span className="now">{tr("unlock_price_now")}</span>
                          <span className="was">{tr("unlock_price_was")}</span>
                          <span className="go" aria-hidden="true">→</span>
                        </div>
                      ) : (
                        <div className="lx-soon">{tr("product_soon_note")}</div>
                      )}
                    </div>
                  </>
                );
                const props = { className: `lx-product ${p.live ? "is-live" : "is-soon"}` };
                return (
                  <div key={p.id} className="lx-card3d" data-card3d={i}>
                    {p.live ? (
                      <Link href={p.href || "/get-reading"} {...props}>
                        {body}
                      </Link>
                    ) : (
                      <div {...props}>{body}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <WhyAstrology />
        <KundliSection />
        <InsideReport />
        <HandQuiz />

        {/* HOW IT WORKS */}
        <section className="lx-section">
          <div className="wrap">
            <div className="lx-head" data-reveal>
              <h2 className="lx-h2">{tr("how_it_works")}</h2>
            </div>
            <div className="lx-steps">
              {[1, 2, 3].map((n, i) => (
                <div key={n} className="lx-step" data-reveal style={{ "--d": `${i * 90}ms` }}>
                  <span className="lx-step-num">{n}</span>
                  <h3>{tr(`step${n}_title`)}</h3>
                  <p>{tr(`step${n}_body`)}</p>
                </div>
              ))}
            </div>
            <div className="lx-honesty" data-reveal>
              {tr("honesty_note")}
            </div>
          </div>
        </section>

        <WhyPalmara />
        <Reviews />
        <Faq />

        {/* FINAL CTA */}
        <section className="lx-final">
          <div className="lx-final-media" aria-hidden="true">
            <img src="/images/product-palm.webp" alt="" loading="lazy" />
          </div>
          <div className="wrap lx-final-inner" data-reveal>
            <h2 className="lx-h2">{tr("final_cta_heading")}</h2>
            <p className="lx-sub">{tr("lx_final_body")}</p>
            <Link href="/get-reading" className="lx-btn">
              {tr("landing_cta")}
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
