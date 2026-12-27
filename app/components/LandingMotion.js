"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { useRouter } from "next/navigation";

// Landing-page-only motion: smooth wheel scrolling (Lenis), reveal-on-scroll,
// a light parallax on the hero photo, and the header turning solid on scroll.
// Everything is undone on unmount so other pages keep native scrolling.
export default function LandingMotion() {
  const router = useRouter();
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
    // Language switch re-renders blocks keyed by their (translated) text, so
    // brand-new [data-reveal] nodes appear; watch for them too, otherwise they
    // stay invisible (Hindi "Why Palmara", "Why astrology" cards etc.).
    const mo = new MutationObserver((muts) => {
      muts.forEach((m) =>
        m.addedNodes.forEach((n) => {
          if (n.nodeType !== 1) return;
          if (n.matches?.("[data-reveal]") && !n.classList.contains("is-in")) io.observe(n);
          n.querySelectorAll?.("[data-reveal]:not(.is-in)").forEach((el) => io.observe(el));
        })
      );
    });
    mo.observe(document.body, { childList: true, subtree: true });

    const header = document.querySelector(".lx-header");
    const hero = document.querySelector(".lx-hero");
    const heroMedia = document.querySelector(".lx-hero-media");
    const heroTilt = document.querySelector(".lx-hero-tilt");
    const heroImg = heroTilt?.querySelector("img");
    const heroFg = document.querySelector(".lx-hero-fg");
    const cue = document.querySelector(".lx-scrollcue");
    const grid = document.querySelector(".lx-products");
    const cards = [...document.querySelectorAll("[data-card3d]")];
    const timeline = document.querySelector(".lx-kpoints");
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    let cols = 1;
    function measure() {
      cols = grid ? getComputedStyle(grid).gridTemplateColumns.split(" ").filter(Boolean).length : 1;
    }
    measure();

    function onScroll(y) {
      header?.classList.toggle("is-solid", y > 40);
      if (cue) cue.style.opacity = y > 40 ? "0" : "1";
      const vh = window.innerHeight;
      // Kundli timeline (phones): the gold line draws down as you scroll and each point lights up when the line reaches it
      if (timeline && window.innerWidth <= 860) {
        const r = timeline.getBoundingClientRect();
        const prog = clamp((vh * 0.72 - r.top) / (r.height || 1), 0, 1);
        timeline.style.setProperty("--prog", (reduce ? 1 : prog).toFixed(3));
        timeline.querySelectorAll("li").forEach((li) => {
          const at = (li.offsetTop + 14) / (r.height || 1);
          li.classList.toggle("lit", reduce || prog >= at);
        });
      }
      if (reduce) return;

      // 1) hero: the palm photo tips back in 3D and recedes as you scroll away
      if (hero && y < hero.offsetHeight * 1.3) {
        const p = clamp(y / hero.offsetHeight, 0, 1);
        if (heroMedia) heroMedia.style.transform = `translate3d(0, ${y * 0.3}px, 0)`;
        if (heroTilt) {
          heroTilt.style.transform = `rotateX(${p * 34}deg) scale(${1 - p * 0.2})`;
          heroTilt.style.opacity = String(1 - p * 0.55);
        }
        if (heroFg) {
          heroFg.style.transform = `translate3d(0, ${-y * 0.22}px, 0)`;
          heroFg.style.opacity = String(clamp(1 - p * 1.5, 0, 1));
        }
      }

      // 2) product cards fly in from depth and settle flat
      cards.forEach((card, i) => {
        const r = card.getBoundingClientRect();
        const t = ease(clamp((vh - r.top) / (vh * 0.55), 0, 1));
        const k = 1 - t;
        const col = cols > 1 ? (i % cols) - (cols - 1) / 2 : 0;
        const side = cols > 1 ? col / ((cols - 1) / 2) : 0;
        card.style.transform = `translate3d(0, ${k * 90}px, ${-k * 260}px) rotateX(${k * 38}deg) rotateY(${side * k * 18}deg)`;
        card.style.opacity = String(0.1 + 0.9 * t);
      });
    }

    // desktop: the palm photo follows the mouse a little
    function onPointer(e) {
      if (!heroImg || reduce) return;
      const mx = (e.clientX / window.innerWidth) * 2 - 1;
      const my = (e.clientY / window.innerHeight) * 2 - 1;
      heroImg.style.transform = `rotateY(${mx * 5}deg) rotateX(${-my * 3}deg) scale(1.03)`;
    }
    if (window.matchMedia("(hover: hover)").matches) window.addEventListener("pointermove", onPointer, { passive: true });
    const onResize = () => {
      measure();
      onScroll(window.scrollY);
    };
    window.addEventListener("resize", onResize);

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
      const page = e.target.closest('a[href^="/"]');
      if (page && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0 && page.getAttribute("href") !== "/") {
        e.preventDefault();
        const href = page.getAttribute("href");
        const lx = document.querySelector(".lx");
        if (reduce || !lx) return router.push(href);
        lx.classList.add("is-leaving");
        setTimeout(() => router.push(href), 320);
        return;
      }
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -70 });
      else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    }
    document.addEventListener("click", onClick, true);

    return () => {
      mo.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
      lenis?.destroy();
      window.removeEventListener("scroll", nativeScroll);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", onResize);
      root.classList.remove("lx-js");
    };
  }, [router]);

  return null;
}
