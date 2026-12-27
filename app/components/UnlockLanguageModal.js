"use client";

import { useEffect, useState } from "react";
import { IconX, IconCheck, IconBook, IconSparkle } from "./icons";
import { t } from "@/lib/i18n";
import { PRODUCTS } from "@/lib/products";
import { PRODUCT_COPY, UI } from "@/lib/productCopy";

const ADDONS = ["audio", "mantra", "lucky", "kundli_print", "second_person"];
const PACK = PRODUCTS.complete_pack;
const PACK_WORTH = PACK.includes.reduce((sum, id) => sum + PRODUCTS[id].price, 0);

const CONFETTI = [
  { dx: "-26px", dy: "-18px", color: "var(--gold)" },
  { dx: "-4px", dy: "-30px", color: "var(--maroon)" },
  { dx: "20px", dy: "-22px", color: "var(--green)" },
  { dx: "-30px", dy: "6px", color: "var(--gold-light)" },
  { dx: "26px", dy: "2px", color: "var(--maroon-deep)" },
  { dx: "6px", dy: "22px", color: "var(--gold)" },
];

// Shown before checkout opens, regardless of which unlock entry point was
// clicked (main CTA, sticky bar, or a locked section's own overlay).
// Two phases in one modal, no extra screen to abandon on: pick a language
// first (bilingual, since we don't know the choice yet), then — once
// picked — the same card swaps to the Mantra Companion order-bump offer in
// the chosen language, with a running total, before checkout ever opens.
export default function UnlockLanguageModal({ open, loading, onContinue, onClose, creditMode = false }) {
  const [phase, setPhase] = useState("language");
  const [chosenLang, setChosenLang] = useState(null);
  const [selected, setSelected] = useState([]); // add-on ids
  const [pack, setPack] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  // Reset to a clean first phase every time the modal is reopened, rather
  // than leaving it wherever the visitor left it last time (e.g. mid-bump
  // after closing without paying).
  useEffect(() => {
    if (open) {
      setPhase("language");
      setChosenLang(null);
      setSelected([]);
      setPack(false);
    }
  }, [open]);

  if (!open) return null;

  function pickLang(l) {
    if (creditMode) return onContinue({ lang: l, items: ["reading"], addonMantra: false });
    setChosenLang(l);
    setPhase("bump");
  }

  function toggleAddon(id) {
    setPack(false);
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      setBurstKey((k) => k + 1);
      return [...prev, id];
    });
  }

  function togglePack() {
    setPack((p) => {
      if (!p) setBurstKey((k) => k + 1);
      return !p;
    });
  }

  const items = pack ? ["complete_pack"] : ["reading", ...selected];

  function handleContinue() {
    onContinue({ lang: chosenLang, items, addonMantra: pack || selected.includes("mantra") });
  }

  const total = items.reduce((sum, id) => sum + PRODUCTS[id].price, 0);
  const u = UI[chosenLang === "hi" ? "hi" : "en"];
  const L = chosenLang === "hi" ? "hi" : "en";

  return (
    <div
      className="modal-overlay fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Choose your report language"
      onClick={loading ? undefined : onClose}
    >
      <div
        className={`modal-card modal-card--lang fade-up ${phase === "bump" ? "modal-card--bump" : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        {!loading && (
          <button className="modal-close" onClick={onClose} aria-label="Close">
            <IconX size={18} />
          </button>
        )}

        {phase === "language" && (
          <div key="phase-language">
            <h2>Choose your report language</h2>
            <p>आपकी रिपोर्ट किस भाषा में चाहिए?</p>
            <div className="lang-choice-row">
              <button
                type="button"
                className="btn btn-secondary lang-choice-btn"
                onClick={() => pickLang("en")}
              >
                English
              </button>
              <button
                type="button"
                className="btn btn-secondary lang-choice-btn"
                onClick={() => pickLang("hi")}
              >
                हिंदी
              </button>
            </div>
          </div>
        )}

        {phase === "bump" && (
          <div key="phase-bump" className="fade-up">
            <button
              type="button"
              className="bump-back-link"
              onClick={() => setPhase("language")}
              disabled={loading}
            >
              {chosenLang === "hi" ? "‹ भाषा बदलें" : "‹ change language"}
            </button>

            <button
              type="button"
              className={`pack-card ${pack ? "pack-card--on" : ""}`}
              onClick={togglePack}
              disabled={loading}
              aria-pressed={pack}
            >
              <span className="bump-badge">
                <IconSparkle size={11} />
                {u.pack_badge}
                <IconSparkle size={11} />
              </span>
              <span className="pack-top">
                <span className="pack-name">{PRODUCT_COPY.complete_pack[L].name}</span>
                <span className="pack-price">
                  <span className="bump-price-was">{u.pack_worth} ₹{PACK_WORTH}</span>
                  <span className="bump-price-now">₹{PACK.price}</span>
                </span>
              </span>
              <span className="pack-line">{PRODUCT_COPY.complete_pack[L].line}</span>
              <span className="pack-cta">
                <span className="bump-checkbox-box">{pack && <IconCheck size={13} />}</span>
                {pack ? u.pack_chosen : u.pack_choose}
              </span>
              {pack && (
                <span key={burstKey} className="confetti-burst" aria-hidden="true">
                  {CONFETTI.map((c, i) => (
                    <i key={i} className="confetti-dot" style={{ "--dx": c.dx, "--dy": c.dy, background: c.color, animationDelay: `${i * 0.03}s` }} />
                  ))}
                </span>
              )}
            </button>

            <p className="addon-or">{u.or_addons}</p>

            <div className={`addon-list ${pack ? "addon-list--muted" : ""}`}>
              {ADDONS.map((id) => {
                const on = !pack && selected.includes(id);
                return (
                  <label key={id} className={`bump-checkbox-row addon-row ${on ? "bump-checkbox-row--checked" : ""}`}>
                    <span className="bump-checkbox-box">{on && <IconCheck size={13} />}</span>
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => toggleAddon(id)}
                      disabled={loading}
                      className="bump-checkbox-input"
                    />
                    <span className="addon-text">
                      <span className="bump-checkbox-label">{PRODUCT_COPY[id][L].name}</span>
                      <span className="addon-line">{PRODUCT_COPY[id][L].line}</span>
                    </span>
                    <span className="bump-price-tag">
                      <span className="bump-price-now">+₹{PRODUCTS[id].price}</span>
                    </span>
                  </label>
                );
              })}
            </div>

            <button
              type="button"
              className="btn btn-primary btn-block bump-cta"
              onClick={handleContinue}
              disabled={loading}
            >
              {loading && <span className="spinner spinner--on-dark" />}
              {loading ? (
                chosenLang === "hi" ? "सुरक्षित भुगतान खुल रहा है…" : "Opening secure checkout…"
              ) : (
                <>
                  {t(chosenLang, "continue_to_payment")}
                  {" — "}
                  <span key={total} className="bump-cta-price">₹{total}</span>
                </>
              )}
            </button>
            <p className="bump-skip-note">{t(chosenLang, "addon_skip_note")}</p>
          </div>
        )}
      </div>
    </div>
  );
}
