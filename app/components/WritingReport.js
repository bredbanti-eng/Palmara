"use client";

import { useEffect, useState } from "react";

const MSGS = {
  en: [
    "Reading the lines of your palm…",
    "Placing your nine planets in your Kundli…",
    "Working out your life periods (dasha)…",
    "Writing about your love life and marriage…",
    "Looking at your career and money…",
    "Mapping your next five years…",
    "Adding the finishing touches…",
  ],
  hi: [
    "आपकी हथेली की रेखाएँ पढ़ी जा रही हैं…",
    "आपकी कुंडली में नौ ग्रह बिठाए जा रहे हैं…",
    "आपकी जीवन दशाएँ निकाली जा रही हैं…",
    "आपके प्रेम और विवाह के बारे में लिखा जा रहा है…",
    "आपका करियर और धन देखा जा रहा है…",
    "आपके अगले पाँच साल तैयार हो रहे हैं…",
    "आख़िरी बारीकियाँ जोड़ी जा रही हैं…",
  ],
};

export default function WritingReport({ lang = "en", error, onRetry }) {
  const L = lang === "hi" ? "hi" : "en";
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % MSGS[L].length), 6000);
    return () => clearInterval(id);
  }, [L]);
  if (error) {
    return (
      <div className="fr-writing">
        <h3>{L === "hi" ? "थोड़ी देर लग रही है" : "This is taking a little longer"}</h3>
        <p>{L === "hi" ? "आपकी रीडिंग सुरक्षित है। कृपया फिर से कोशिश करें।" : "Your reading is safe. Please try again."}</p>
        <button className="lx-btn" onClick={onRetry}>
          {L === "hi" ? "फिर से कोशिश करें" : "Try again"}
        </button>
      </div>
    );
  }
  return (
    <div className="fr-writing">
      <span className="spinner" />
      <h3>{L === "hi" ? "आपकी पूरी रीडिंग लिखी जा रही है" : "Writing your full reading"}</h3>
      <p>{MSGS[L][i]}</p>
      <p className="fr-small fr-center">{L === "hi" ? "लगभग एक मिनट लगता है। यह पेज खुला रखें।" : "This takes about a minute. Please keep this page open."}</p>
    </div>
  );
}
