"use client";

import { useState } from "react";

// Two quick picture questions after the palm photo: the buyer looks at
// their own hand and tells us about their heart and fate lines. Our photo
// check only measures hand shape, so these answers are what make the line
// text personal. "Not sure" falls back to "hands like yours usually…".
const T = {
  en: {
    title: "Two quick questions about your lines",
    sub: "Look at your palm in good light. Your answers make the line part of your reading about you, not just your hand type.",
    q1: "Is your heart line deep or faint?",
    q1hint: "The top line, running under your fingers.",
    q2: "Your fate line…",
    q2hint: "The line running up the middle of your palm, towards the middle finger.",
    deep: "Deep and clear",
    faint: "Faint or thin",
    high: "Goes far up",
    mid: "Starts near the middle",
    none: "Can't see one",
    unsure: "Not sure",
    next: "Continue",
    step: "Step 2 of 3",
  },
  hi: {
    title: "आपकी रेखाओं के बारे में दो छोटे सवाल",
    sub: "अच्छी रोशनी में अपनी हथेली देखें। आपके जवाब से रेखाओं वाला हिस्सा सिर्फ़ आपके हाथ के प्रकार पर नहीं, आप पर लिखा जाएगा।",
    q1: "आपकी हृदय रेखा गहरी है या हल्की?",
    q1hint: "सबसे ऊपर वाली रेखा, जो उंगलियों के नीचे चलती है।",
    q2: "आपकी भाग्य रेखा…",
    q2hint: "हथेली के बीच से ऊपर, बीच वाली उंगली की ओर जाने वाली रेखा।",
    deep: "गहरी और साफ़",
    faint: "हल्की या पतली",
    high: "काफ़ी ऊपर तक जाती है",
    mid: "बीच से शुरू होती है",
    none: "नहीं दिखती",
    unsure: "पक्का नहीं पता",
    next: "आगे बढ़ें",
    step: "चरण 2 / 3",
  },
};

const PALM = "M30 118 C22 96 20 80 22 66 L20 34 C19 28 28 27 29 34 L31 58 L32 20 C32 13 41 13 41 20 L42 56 L45 15 C45 8 54 9 54 16 L53 56 L58 23 C59 17 67 18 66 25 L63 66 C69 59 77 53 82 57 C86 60 82 66 78 71 C70 81 66 96 64 118 Z";

function Pic({ kind }) {
  const heart = { deep: { w: 4.5, o: 1, d: "" }, faint: { w: 1.6, o: 0.55, d: "3 3" } };
  const fate = { high: "M46 112 C45 92 45 70 46 50", mid: "M46 112 C45 100 45 92 46 82", none: null };
  return (
    <svg viewBox="0 0 100 124" className="plq-pic" aria-hidden="true">
      <path d={PALM} fill="rgba(246,215,122,.08)" stroke="#d9a63a" strokeWidth="1.6" />
      {(kind === "deep" || kind === "faint") && (
        <path d="M24 70 C38 64 52 63 66 60" fill="none" stroke="#ff8fa3" strokeWidth={heart[kind].w} opacity={heart[kind].o} strokeDasharray={heart[kind].d} strokeLinecap="round" />
      )}
      {(kind === "high" || kind === "mid") && <path d={fate[kind]} fill="none" stroke="#b8f28a" strokeWidth="3.4" strokeLinecap="round" />}
      {kind === "none" && <text x="46" y="98" textAnchor="middle" fontSize="20" fill="#b8f28a" opacity=".8">?</text>}
      {kind === "unsure" && <text x="46" y="92" textAnchor="middle" fontSize="26" fill="#cdb991">?</text>}
    </svg>
  );
}

export default function PalmLineQuestions({ lang = "en", onDone }) {
  const L = lang === "hi" ? "hi" : "en";
  const t = T[L];
  const [heart, setHeart] = useState(null);
  const [fate, setFate] = useState(null);
  const opt = (value, current, set) => (
    <button key={value} type="button" className={`plq-opt ${current === value ? "on" : ""}`} onClick={() => set(value)} aria-pressed={current === value}>
      <Pic kind={value} />
      <span>{t[value]}</span>
    </button>
  );
  return (
    <div className="card fade-up plq">
      <div className="plq-step">{t.step}</div>
      <h3>{t.title}</h3>
      <p className="plq-sub">{t.sub}</p>

      <p className="plq-q">{t.q1}</p>
      <p className="plq-hint">{t.q1hint}</p>
      <div className="plq-grid plq-3">{["deep", "faint", "unsure"].map((v) => opt(v, heart, setHeart))}</div>

      <p className="plq-q">{t.q2}</p>
      <p className="plq-hint">{t.q2hint}</p>
      <div className="plq-grid plq-4">{["high", "mid", "none", "unsure"].map((v) => opt(v, fate, setFate))}</div>

      <button type="button" className="btn btn-primary btn-block" disabled={!heart || !fate} onClick={() => onDone({ heart, fate })}>
        {t.next}
      </button>
    </div>
  );
}
