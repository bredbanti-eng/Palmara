"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useLang } from "./LangProvider";
import { READINGS } from "@/lib/readings";

// Scroll-driven hero: a photoreal palm (150 frames in 10 sprite sheets) turns
// as you scroll, and gold light traces the heart, head, life and fate lines.
// Ported from the "Palmara hero scroll" artifact; assets live in /public/hero.
const A = "/hero/";

export default function HandScroll() {
  const { lang, tr } = useLang();
  const trackRef = useRef(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const stage = track.querySelector(".hs-stage");
    const cv = track.querySelector("canvas");
    const g = cv.getContext("2d", { alpha: false });
    const $ = (id) => track.querySelector(`[data-hs="${id}"]`);
    let alive = true;

    const N = 150, X0 = 700, FW = 580, FH = 720, REST = 8, BG = "22,7,9";
    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const mix = (a, b, t) => a + (b - a) * t;
    const ease = (t) => t * t * (3 - 2 * t);
    const step = (a, b, v) => ease(clamp((v - a) / (b - a)));

    const KEYS = [
      { p: 0, f: REST, x: 985, y: 360, z: 1, d: 0 },
      { p: 0.05, f: REST, x: 985, y: 360, z: 1, d: 0 },
      { p: 0.2, f: 140, x: 925, y: 370, z: 1.1, d: 0.05 },
      { p: 0.25, f: 146, x: 925, y: 370, z: 1.12, d: 0.05 },
      { p: 0.37, f: 34, x: 890, y: 365, z: 1.5, d: 0.4 },
      { p: 0.47, f: 22, x: 885, y: 365, z: 1.58, d: 0.42 },
      { p: 0.52, f: 18, x: 925, y: 415, z: 1.5, d: 0.42 },
      { p: 0.6, f: 10, x: 925, y: 415, z: 1.56, d: 0.42 },
      { p: 0.65, f: 14, x: 965, y: 480, z: 1.5, d: 0.42 },
      { p: 0.73, f: 26, x: 965, y: 480, z: 1.56, d: 0.42 },
      { p: 0.78, f: 20, x: 925, y: 475, z: 1.45, d: 0.42 },
      { p: 0.85, f: 10, x: 925, y: 470, z: 1.5, d: 0.42 },
      { p: 0.94, f: REST, x: 985, y: 360, z: 1, d: 0.25 },
      { p: 1, f: 0, x: 985, y: 360, z: 1.02, d: 0.25 },
    ];
    const COPY = [["c0", -1, 0.045], ["c1", 0.13, 0.27], ["c2", 0.36, 0.475], ["c3", 0.51, 0.605], ["c4", 0.64, 0.735], ["c5", 0.77, 0.86], ["c6", 0.92, 2]];
    const LINES = [[0.35, 0.44, 0.48], [0.49, 0.57, 0.61], [0.62, 0.7, 0.74], [0.75, 0.83, 0.87]];
    function pose(p) {
      let i = 1;
      while (i < KEYS.length - 1 && KEYS[i].p < p) i++;
      const a = KEYS[i - 1], b = KEYS[i], t = ease(clamp((p - a.p) / (b.p - a.p))), o = {};
      for (const k of "fxyzd") o[k] = mix(a[k], b[k], t);
      return o;
    }

    // ---- assets: coarse frames first so scrolling works early
    const fr = new Array(N).fill(null), flame = [];
    let plate = null, pts = null, dirty = true;
    const blob = async (u) => {
      const r = await fetch(A + u);
      if (!r.ok) throw 0;
      return r.blob();
    };
    const small = Math.min(screen.width, screen.height) < 700;
    const sheets = small ? [8, 4, 0, 6, 2] : [8, 3, 0, 5, 1, 6, 2, 7, 4, 9];
    let ready;
    const first = new Promise((r) => (ready = r));
    async function sheet(k) {
      try {
        const b = await blob(`s${k}.webp`);
        await Promise.all(
          Array.from({ length: 15 }, async (_, c) => {
            const bm = await createImageBitmap(b, (c % 5) * FW, Math.floor(c / 5) * FH, FW, FH);
            if (alive) fr[c * 10 + k] = bm;
          })
        );
      } catch (e) {}
      dirty = true;
    }
    (async () => {
      const pl = blob("plate.webp").then((b) => createImageBitmap(b)).then((b) => { plate = b; dirty = true; }).catch(() => {});
      fetch(A + "lines.json").then((r) => r.json()).then((j) => { pts = j; dirty = true; }).catch(() => {});
      await Promise.all([sheet(sheets[0]), pl]);
      blob("flame.webp").then(async (b) => {
        for (let i = 0; i < 16; i++) flame[i] = await createImageBitmap(b, (i % 4) * 240, Math.floor(i / 4) * 200, 240, 200);
      }).catch(() => {});
      await sheet(sheets[1]);
      await sheet(sheets[2]);
      ready();
      for (const k of sheets.slice(3)) { if (!alive) return; await sheet(k); }
    })();
    function near(f) {
      f = clamp(Math.round(f), 0, N - 1);
      for (let d = 0; d < N; d++) { if (fr[f - d]) return fr[f - d]; if (fr[f + d]) return fr[f + d]; }
      return null;
    }

    // ---- layout
    let W = 1, H = 1, D = 1, tall = false, base = 1, ax = 0, ay = 0;
    function size() {
      const r = stage.getBoundingClientRect();
      W = r.width; H = r.height; D = Math.min(devicePixelRatio || 1, 2);
      cv.width = W * D; cv.height = H * D;
      tall = W / H < 1.12;
      track.classList.toggle("tall", tall);
      if (tall) { base = Math.min((W * 0.92) / 470, (H * 0.6) / 720); ax = W * 0.5; ay = 62 + 360 * base; }
      else { base = Math.max(W / 1280, H / 720); ax = Math.min(W - 295 * base, W * 0.77); ay = 360 * base + H * 0.055; }
      dirty = true;
    }
    const ro = new ResizeObserver(size);
    ro.observe(stage);
    size();

    // ---- floating gold dust
    let sd = 7;
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const dust = Array.from({ length: small ? 46 : 90 }, () => ({ x: rnd(), y: rnd(), z: 0.25 + rnd() * rnd() * 1.6, s: rnd() * 6.28, v: 0.4 + rnd() }));

    // Draws one palm line up to fraction t, as a smooth curve (quadratic
    // segments through midpoints) with a soft, narrow golden glow.
    function strokeLine(P, o, t, fade, S, ox, oy) {
      if (t <= 0 || fade <= 0) return;
      const q = (i) => [ox + (P[o + i * 2] + X0) * S, oy + P[o + i * 2 + 1] * S];
      const n = 27 * t, k = Math.floor(n);
      const pts = [];
      for (let i = 0; i <= k; i++) pts.push(q(i));
      if (k < 27) { const a = q(k), b = q(k + 1), u = n - k; pts.push([mix(a[0], b[0], u), mix(a[1], b[1], u)]); }
      if (pts.length < 2) return;
      const path = () => {
        g.beginPath();
        g.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length - 1; i++) {
          const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
          g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
        }
        const L = pts[pts.length - 1];
        g.lineTo(L[0], L[1]);
      };
      const tip = pts[pts.length - 1];
      g.lineCap = g.lineJoin = "round";
      g.globalCompositeOperation = "lighter";
      for (const [w, c] of [[7, "255,130,30,.07"], [4, "255,160,50,.16"], [2, "255,200,100,.45"]]) {
        path(); g.lineWidth = w * S; g.globalAlpha = fade; g.strokeStyle = `rgba(${c})`; g.stroke();
      }
      g.globalCompositeOperation = "source-over";
      path(); g.lineWidth = 0.9 * S; g.strokeStyle = "#fff3c8"; g.stroke();
      if (t < 1) {
        const r = 12 * S, h = g.createRadialGradient(tip[0], tip[1], 0, tip[0], tip[1], r);
        h.addColorStop(0, "rgba(255,240,190,.9)"); h.addColorStop(0.25, "rgba(255,190,80,.45)"); h.addColorStop(1, "rgba(255,140,30,0)");
        g.globalCompositeOperation = "lighter"; g.fillStyle = h; g.fillRect(tip[0] - r, tip[1] - r, r * 2, r * 2); g.globalCompositeOperation = "source-over";
      }
      g.globalAlpha = 1;
    }
    const fadeBox = (x0, y0, x1, y1, rx, ry, rw, rh, a = 1) => {
      const l = g.createLinearGradient(x0, y0, x1, y1);
      l.addColorStop(0, `rgba(${BG},${a})`); l.addColorStop(0.5, `rgba(${BG},${a * 0.5})`); l.addColorStop(1, `rgba(${BG},0)`);
      g.fillStyle = l; g.fillRect(rx, ry, rw, rh);
    };

    function draw(p, time, intro) {
      const c = pose(p);
      let f = c.f, z = 1 + (c.z - 1) * (tall ? 0.62 : 0.8);
      if (intro < 1) { const e = 1 - Math.pow(1 - intro, 3); f = mix(128, f, e); z *= mix(1.12, 1, e); }
      const S = base * z, zoomed = clamp((c.z - 1) / 0.5);
      const fx = mix(ax, tall ? W * 0.5 : W * 0.7, zoomed), fy = mix(ay, tall ? H * 0.36 : H * 0.52, zoomed);
      const ox = fx - c.x * S, oy = fy - c.y * S, R = ox + 1280 * S, B = oy + FH * S, im = near(f);
      g.setTransform(D, 0, 0, D, 0, 0); g.globalAlpha = 1; g.fillStyle = `rgb(${BG})`; g.fillRect(0, 0, W, H);
      if (plate) {
        g.drawImage(plate, ox, oy, 760 * S, FH * S);
        if (flame.length > 15 && !tall) { const k = Math.floor(time / 85) % 30, i = k < 16 ? k : 30 - k; if (flame[i]) g.drawImage(flame[i], ox, oy + 520 * S, 240 * S, 200 * S); }
      }
      if (im) g.drawImage(im, ox + X0 * S, oy, FW * S, FH * S);
      if (oy > 0) fadeBox(0, oy - 1, 0, oy + Math.min(6 * S, 14), 0, oy - 1, W, 16);
      if (R < W + 2) fadeBox(R, 0, R - 70 * S, 0, R - 70 * S, 0, W - R + 70 * S + 2, H);
      if (ox > 2) fadeBox(ox, 0, ox + 120 * S, 0, 0, 0, ox + 120 * S, H);
      if (B < H + 2) fadeBox(0, B, 0, B - 170 * S, 0, B - 170 * S, W, H);
      if (c.d) { g.fillStyle = `rgba(20,3,2,${c.d})`; g.fillRect(0, 0, W, H); }
      if (pts) {
        const P = pts[clamp(Math.round(f), 0, N - 1)], vis = 1 - step(62, 96, f), end = step(0.88, 0.96, p);
        for (let i = 0; i < 4; i++) {
          const [a, b, o] = LINES[i], t = ease(clamp((p - a) / (b - a))), dim = mix(1, 0.22, step(o, o + 0.03, p));
          strokeLine(P, i * 56, t, vis * mix(dim, 1, end), S, ox, oy);
        }
      }
      if (tall) fadeBox(0, H, 0, H * 0.5, 0, H * 0.5, W, H * 0.5, 0.98);
      else fadeBox(0, 0, W * 0.56, 0, 0, 0, W * 0.56, H, 0.35 + 0.55 * zoomed);
      if (tall && zoomed) fadeBox(0, 40, 0, 130, 0, 0, W, 130, zoomed);
      g.globalCompositeOperation = "lighter";
      for (const d of dust) {
        const x = ((((d.x * W * 1.2 - (f * 1.1 + (c.x - 985) * 0.8) * d.z + Math.sin((time / 4000) * d.v + d.s) * 14) % (W * 1.2)) + W * 1.2) % (W * 1.2)) - W * 0.1;
        const y = ((((d.y * H * 1.2 - (time / 90) * d.v * d.z - (c.y - 360) * d.z * 0.8) % (H * 1.2)) + H * 1.2) % (H * 1.2)) - H * 0.1;
        const r = d.z > 1.2 ? 3.2 : 0.55 + d.z * 0.8, a = d.z > 1.2 ? 0.1 : 0.2 + 0.45 * Math.abs(Math.sin((time / 1700) * d.v + d.s));
        g.fillStyle = `rgba(255,186,88,${a})`; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill();
      }
      g.globalCompositeOperation = "source-over";
    }
    function words(p) {
      for (const [id, a, b] of COPY) {
        const e = $(id);
        if (!e) continue;
        const i = a < 0 ? 1 : step(a, a + 0.03, p), o = b > 1 ? 1 : 1 - step(b - 0.02, b + 0.012, p), v = i * o;
        e.style.opacity = v;
        e.style.visibility = v < 0.02 ? "hidden" : "visible";
        e.style.transform = calm ? "none" : `translateY(${(1 - i) * 34 - (1 - o) * 34}px)`;
      }
      const hint = $("hint");
      if (hint) hint.style.opacity = 1 - step(0.005, 0.03, p);
      // chapter progress for the four lines
      const prog = $("prog");
      if (prog) {
        const on = p > 0.33 && p < 0.88;
        prog.style.opacity = on ? 1 : 0;
        const idx = LINES.reduce((acc, [a], i) => (p >= a - 0.02 ? i : acc), -1);
        prog.querySelectorAll("span").forEach((d, i) => d.classList.toggle("on", i === idx));
      }
    }

    // ---- run
    const target = () => { const r = track.getBoundingClientRect(); return clamp(-r.top / (r.height - H)); };
    let cur = target(), t0 = 0, last = 0, live = true, raf = 0, lastP = -1;
    let introOn = !calm && cur < 0.01;
    if (introOn) first.then(() => { t0 = performance.now(); });
    const io = new IntersectionObserver((e) => { live = e[0].isIntersecting; });
    io.observe(stage);
    function tick(now) {
      raf = requestAnimationFrame(tick);
      if (!live) return;
      const dt = Math.min(50, now - last); last = now;
      const tg = target();
      cur = calm ? tg : cur + (tg - cur) * (1 - Math.exp(-dt / 90));
      if (Math.abs(tg - cur) < 1e-5) cur = tg;
      let k = 1;
      if (introOn) { k = t0 ? clamp((now - t0) / 2600) : 0; if ((t0 && k >= 1) || tg > 0.02) { introOn = false; k = 1; } }
      if (calm && !dirty && tg === lastP) return;
      lastP = tg; dirty = false;
      draw(cur, calm ? 0 : now, k);
      words(cur);
    }
    raf = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div ref={trackRef} className="hs-track">
      <div className="hs-stage">
        <canvas role="img" aria-label={tr("hs_canvas_label")} />
        <div className="hs-texts">
        <section className="hs-copy" data-hs="c0">
          <h1>{tr("landing_headline")}</h1>
          <p>{tr("hs_c0_body")}</p>
          <Link className="lx-btn" href="/get-reading">{tr("landing_cta")}</Link>
          <nav className="hs-row" aria-label={lang === "hi" ? "सभी रीडिंग" : "All readings"}>
            {READINGS.map((r) => (
              <Link key={r.id} href={r.href}>{lang === "hi" ? r.hi : r.en} <b>₹{r.price}</b></Link>
            ))}
          </nav>
        </section>
        <section className="hs-copy" data-hs="c1">
          <h2>{tr("hs_c1_title")}</h2>
          <p>{tr("hs_c1_body")}</p>
        </section>
        {["heart", "head", "life", "fate"].map((id, i) => (
          <section key={id} className="hs-copy" data-hs={`c${i + 2}`}>
            <h2>{tr(`story_${id}_title`)}</h2>
            <p>{tr(`story_${id}_body`)}</p>
          </section>
        ))}
        <section className="hs-copy" data-hs="c6">
          <h2>{tr("hs_c6_title")}</h2>
          <p>{tr("hs_c6_body")}</p>
          <Link className="lx-btn" href="/get-reading">{tr("landing_cta")}</Link>
        </section>
        <div className="hs-hint" data-hs="hint">{tr("hs_hint")}</div>
        </div>
        <div className="hs-progress" data-hs="prog" aria-hidden="true">
          <span /><span /><span /><span />
        </div>
      </div>
    </div>
  );
}
