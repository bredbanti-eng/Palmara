"use client";

import Link from "next/link";
import { useLang } from "./LangProvider";

const PRODUCTS = [
  { id: "palm", img: "/images/product-palm.webp", live: true, href: "/get-reading" },
  { id: "match", img: "/images/product-match.webp" },
  { id: "forecast", img: "/images/product-forecast.webp" },
  { id: "bundle", img: "/images/product-bundle.webp" },
];

// Cheap CSS-only 3D tilt: the pointer position sets two custom properties.
function tilt(e) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  el.style.setProperty("--ry", `${x * 14}deg`);
  el.style.setProperty("--rx", `${-y * 14}deg`);
  el.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
  el.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
}
function untilt(e) {
  const el = e.currentTarget;
  el.style.setProperty("--ry", "0deg");
  el.style.setProperty("--rx", "0deg");
}

export default function ProductCards() {
  const { tr } = useLang();

  return (
    <section id="products" className="section products">
      <span className="eyebrow">{tr("services_kicker")}</span>
      <h2 style={{ marginTop: 0, marginBottom: "var(--space-6)" }}>{tr("products_heading")}</h2>
      <div className="product-grid">
        {PRODUCTS.map((p, i) => {
          const inner = (
            <>
              <div className="product-glare" aria-hidden="true" />
              <div className="product-photo">
                <img src={p.img} alt="" loading="lazy" width="900" height="675" />
              </div>
              <div className="product-top">
                {p.live ? (
                  <span className="product-badge product-badge--live">{tr("product_badge_live")}</span>
                ) : (
                  <span className="product-badge">{tr("product_badge_soon")}</span>
                )}
              </div>
              <h3>{tr(`product_${p.id}_title`)}</h3>
              <p>{tr(`product_${p.id}_desc`)}</p>
              <div className="product-foot">
                {p.live ? (
                  <>
                    <span className="price-now">{tr("unlock_price_now")}</span>
                    <span className="price-was">{tr("unlock_price_was")}</span>
                    <span className="product-arrow" aria-hidden="true">→</span>
                  </>
                ) : (
                  <span className="product-soon-note">{tr("product_soon_note")}</span>
                )}
              </div>
            </>
          );
          const cls = `product-card fade-up stagger-${(i % 3) + 1} ${p.live ? "is-live" : "is-soon"}`;
          return p.live ? (
            <Link key={p.id} href={p.href} className={cls} onPointerMove={tilt} onPointerLeave={untilt}>
              {inner}
            </Link>
          ) : (
            <div key={p.id} className={cls} onPointerMove={tilt} onPointerLeave={untilt}>
              {inner}
            </div>
          );
        })}
      </div>
    </section>
  );
}
