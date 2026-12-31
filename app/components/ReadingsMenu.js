"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useLang } from "./LangProvider";
import { READINGS } from "@/lib/readings";

export default function ReadingsMenu() {
  const { lang: site } = useLang();
  const lang = site === "hi" ? "hi" : "en";
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const btn = useRef(null);

  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const key = (e) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <div className="rm" ref={box}>
      <button ref={btn} type="button" className="rm-btn" aria-expanded={open} aria-controls="readings-menu" onClick={() => setOpen((o) => !o)}>
        {lang === "hi" ? "रीडिंग" : "Readings"}
        <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" /></svg>
      </button>
      <nav id="readings-menu" className="rm-list" hidden={!open} aria-label={lang === "hi" ? "सभी रीडिंग" : "All readings"}>
        {READINGS.map((r) => (
          <Link key={r.id} href={r.href} onClick={() => setOpen(false)}>
            <span>{r[lang]}</span>
            <b>₹{r.price}</b>
          </Link>
        ))}
        <Link href="/my-readings" className="rm-mine" onClick={() => setOpen(false)}>
          {lang === "hi" ? "मेरी रीडिंग खोजें" : "Find my readings"}
        </Link>
      </nav>
    </div>
  );
}
