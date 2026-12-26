"use client";

import { useEffect } from "react";
import Lenis from "lenis";

// The landing page's motion for the creator pages: smooth wheel scrolling, sections that
// rise in ([data-reveal]) and cards that come in from depth ([data-card3d]).
// `view` changes whenever the page swaps its content, so new elements are picked up.
export default function CreatorMotion({ view = "" }) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 3), smoothWheel: true });
    let raf = requestAnimationFrame(function loop(time) {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    });
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    root.classList.add("lx-js");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));

    const cards = [...document.querySelectorAll("[data-card3d]")];
    const grid = cards[0]?.parentElement;
    let cols = 1;
    function draw() {
      if (!grid) return;
      const vh = window.innerHeight;
      const top = grid.getBoundingClientRect().top;
      cards.forEach((card, i) => {
        // offsetTop ignores the card's own transform, so the motion can't feed back into itself
        const y = top + card.offsetTop;
        const p = Math.min(1, Math.max(0, (vh - y) / (vh * 0.4)));
        const k = Math.pow(1 - p, 3);
        const side = cols > 1 ? ((i % cols) / (cols - 1)) * 2 - 1 : 0;
        card.style.transform = k ? `perspective(1200px) translate3d(0, ${k * 70}px, ${-k * 220}px) rotateX(${k * 30}deg) rotateY(${side * k * 14}deg)` : "";
        card.style.opacity = k ? String(1 - k * 0.9) : "";
      });
    }
    function measure() {
      if (grid) cols = getComputedStyle(grid).gridTemplateColumns.split(" ").filter(Boolean).length;
      draw();
    }
    measure();
    window.addEventListener("scroll", draw, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", draw);
      window.removeEventListener("resize", measure);
      cards.forEach((c) => { c.style.transform = ""; c.style.opacity = ""; });
      root.classList.remove("lx-js");
    };
  }, [view]);

  return null;
}
