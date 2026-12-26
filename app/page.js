"use client";

import Link from "next/link";
import SiteFooter from "./components/SiteFooter";
import PalmaraIcon from "./components/PalmaraIcon";
import LandingMotion from "./components/LandingMotion";
import { useLang } from "./components/LangProvider";

const PRODUCTS = [
  { id: "palm", img: "/images/product-palm.webp", live: true },
  { id: "match", img: "/images/product-match.webp" },
  { id: "forecast", img: "/images/product-forecast.webp" },
  { id: "bundle", img: "/images/product-bundle.webp" },
];
const LINES = ["heart", "head", "life", "fate"];

export default function LandingPage() {
  const { lang, setLang, tr } = useLang();

  return (
    <div className={`lx ${lang === "hi" ? "lx-hi" : ""}`}>
      <LandingMotion />

      <header className="lx-header">
        <div className="wrap lx-header-inner">
          <Link href="/" className="lx-wordmark">
            <PalmaraIcon size={28} reversed />
            {tr("brand")}
          </Link>
          <div className="lx-lang" role="group" aria-label="Language">
            <button type="button" className={lang === "en" ? "active" : ""} aria-pressed={lang === "en"} onClick={() => setLang("en")}>
              English
            </button>
            <button type="button" className={lang === "hi" ? "active" : ""} aria-pressed={lang === "hi"} onClick={() => setLang("hi")}>
              हिंदी
            </button>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="lx-hero">
        <div className="lx-hero-media" aria-hidden="true">
          <picture className="lx-hero-tilt">
            <source media="(max-width: 860px)" srcSet="/images/hero-palm-mobile.webp" />
            <img src="/images/hero-palm-desktop.webp" alt="" fetchPriority="high" />
          </picture>
        </div>
        <div className="lx-hero-shade" aria-hidden="true" />
        <div className="wrap lx-hero-inner lx-hero-fg">
          <div className="lx-hero-copy">
            <p className="lx-kicker lx-load lx-d1">{tr("lx_kicker")}</p>
            <h1 className="lx-h1 lx-load lx-d2">{tr("landing_headline")}</h1>
            <p className="lx-lead lx-load lx-d3">{tr("landing_sub")}</p>
            <div className="lx-actions lx-load lx-d4">
              <Link href="/get-reading" className="lx-btn">
                {tr("landing_cta")}
              </Link>
              <a href="#readings" className="lx-link">
                {tr("hero_explore")}
              </a>
            </div>
            <ul className="lx-chips lx-load lx-d5">
              <li>{tr("trust_3")}</li>
              <li>{tr("lx_trust_photo")}</li>
              <li>{tr("lx_trust_pay")}</li>
            </ul>
          </div>
        </div>
        <a href="#readings" className="lx-scrollcue" aria-label={tr("hero_explore")}>
          <span />
        </a>
      </section>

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
                      {p.live ? (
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
                      <Link href="/get-reading" {...props}>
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

        {/* THE FOUR LINES */}
        <section className="lx-section lx-lines">
          <div className="wrap lx-lines-grid">
            <div className="lx-lines-photo" data-reveal>
              <img src="/images/hero-palm-mobile.webp" alt="" loading="lazy" width="941" height="1672" />
            </div>
            <div>
              <div className="lx-head" data-reveal>
                <p className="lx-kicker">{tr("teaser_kicker")}</p>
                <h2 className="lx-h2">{tr("lx_lines_heading")}</h2>
                <p className="lx-sub">{tr("lx_lines_lead")}</p>
              </div>
              <ol className="lx-linelist">
                {LINES.map((id, i) => (
                  <li key={id} data-reveal style={{ "--d": `${i * 80}ms` }}>
                    <span className="num">0{i + 1}</span>
                    <div>
                      <h3>{tr(`story_${id}_title`)}</h3>
                      <p>{tr(`story_${id}_body`)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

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
