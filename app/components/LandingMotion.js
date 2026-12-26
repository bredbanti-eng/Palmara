"use client";

import { useEffect } from "react";
import Lenis from "lenis";

// Landing-page-only motion: smooth wheel scrolling (Lenis), reveal-on-scroll,
// a light parallax on the hero photo, and the header turning solid on scroll.
// Everything is undone on unmount so other pages keep native scrolling.
export default function LandingMotion() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    root.classList.add("lx-js");

    // reveal on scroll
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));

    const header = document.querySelector(".lx-header");
    const heroImg = document.querySelector(".lx-hero-media");
    const desktop = window.matchMedia("(min-width: 861px)").matches;

    function onScroll(y) {
      header?.classList.toggle("is-solid", y > 40);
      if (heroImg && desktop && !reduce && y < window.innerHeight * 1.2) {
        heroImg.style.transform = `translate3d(0, ${y * 0.18}px, 0)`;
      }
    }

    let lenis = null;
    let raf = 0;
    if (!reduce) {
      lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 3), smoothWheel: true });
      lenis.on("scroll", ({ scroll }) => onScroll(scroll));
      const loop = (time) => {
        lenis.raf(time);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }
    const nativeScroll = () => onScroll(window.scrollY);
    if (!lenis) window.addEventListener("scroll", nativeScroll, { passive: true });
    onScroll(window.scrollY);

    // in-page anchor links glide instead of jumping
    function onClick(e) {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -70 });
      else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    }
    document.addEventListener("click", onClick);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      lenis?.destroy();
      window.removeEventListener("scroll", nativeScroll);
      document.removeEventListener("click", onClick);
      root.classList.remove("lx-js");
    };
  }, []);

  return null;
}
