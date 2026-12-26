"use client";

import Link from "next/link";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import CreatorMotion from "../components/CreatorMotion";
import { useLang } from "../components/LangProvider";
import { REPORT_SECTIONS } from "@/lib/reportSections";

// Written by hand to show the format. This is not a real customer's reading.
const SAMPLE = {
  personality: "Your Earth hand, with a square palm and shorter fingers, is traditionally linked to steadiness. You like plans that work in real life. Your heart line curves gently towards the index finger, which is read as warmth that shows more in what you do than in what you say.",
  career: "Your fate line begins in the middle of the palm instead of at the wrist. This is often read as someone who finds their direction after trying a few paths. Roles where people depend on you may suit you better than roles that change every month.",
  wealth: "Earth hands are traditionally linked to careful habits with money. You may prefer slow and safe over quick and exciting. The question to ask yourself is whether being careful sometimes stops you from starting.",
  love: "A curved heart line is read as someone who cares openly once trust is there. You may take time to let people in. With the right person, small daily gestures matter more to you than big promises.",
  challenges: "Your head line runs straight across the palm, which is linked to clear, practical thinking. The same strength can make you overthink feelings. Letting someone else take the lead once in a while could be good practice.",
};
const SAMPLE_HI = {
  "personality": "आपका हाथ पृथ्वी तत्व का है, यानी चौकोर हथेली और छोटी उँगलियाँ। परंपरा में इसे स्थिरता से जोड़ा जाता है। आपको ऐसी योजनाएँ पसंद हैं जो असल ज़िंदगी में काम करें। आपकी हृदय रेखा तर्जनी की ओर हल्की मुड़ती है, जिसे ऐसे अपनेपन के रूप में पढ़ा जाता है जो बातों से ज़्यादा कामों में दिखता है।",
  "career": "आपकी भाग्य रेखा कलाई की जगह हथेली के बीच से शुरू होती है। इसे अक्सर ऐसे व्यक्ति से जोड़ा जाता है जिसे कुछ रास्ते आज़माने के बाद अपनी दिशा मिलती है। जिन कामों में लोग आप पर भरोसा करते हैं, वे हर महीने बदलने वाले कामों से ज़्यादा आपके अनुकूल हो सकते हैं।",
  "wealth": "पृथ्वी तत्व के हाथ को परंपरा में पैसों की सावधानी से जोड़ा जाता है। आपको तेज़ और रोमांचक की जगह धीमा और सुरक्षित रास्ता पसंद हो सकता है। खुद से पूछें, क्या यह सावधानी कभी-कभी आपको शुरुआत करने से रोकती है?",
  "love": "मुड़ी हुई हृदय रेखा को ऐसे व्यक्ति से जोड़ा जाता है जो भरोसा होने पर खुलकर परवाह करता है। लोगों को करीब आने देने में आपको समय लग सकता है। सही इंसान के साथ बड़े वादों से ज़्यादा रोज़ की छोटी बातें आपके लिए मायने रखती हैं।",
  "challenges": "आपकी मस्तिष्क रेखा हथेली पर सीधी चलती है, जिसे साफ़ और व्यावहारिक सोच से जोड़ा जाता है। यही ताकत आपको भावनाओं के बारे में ज़्यादा सोचने पर मजबूर कर सकती है। कभी-कभी किसी और को आगे रहने देना अच्छा अभ्यास हो सकता है।"
};
const YEARS_HI = [["2027", "निर्माण: जो शुरू किया, उसे पूरा करने का साल"], ["2028", "जुड़ाव: रिश्ते सबसे आगे रहेंगे"], ["2029", "दिशा: आप कैसा काम चाहते हैं, यह और साफ़ होगा"]];
const YEARS = [["2027", "Building: a year to finish what you started"], ["2028", "Connection: relationships take the front seat"], ["2029", "Direction: a clearer sense of the work you want"]];

export default function SampleReport() {
  const { lang } = useLang();
  const hi = lang === "hi";
  const sample = hi ? SAMPLE_HI : SAMPLE;
  return (
    <div className="theme-dark legal-page">
      <SiteHeader />
      <CreatorMotion />
      <main className="wrap wrap-narrow legal">
        <h1>{hi ? "सैंपल रिपोर्ट" : "Sample report"}</h1>
        <p><strong>{hi ? "यह एक सैंपल है, किसी असली ग्राहक की रीडिंग नहीं।" : "This is a sample, not a real customer's reading."}</strong> {hi ? "हमने इसे यह दिखाने के लिए लिखा है कि Palmara रिपोर्ट कैसी दिखती है। असली रिपोर्ट इससे लंबी होती है।" : "We wrote it to show what a Palmara report looks like. It is shorter than a real one."}</p>
        <p className="updated">{hi ? "सैंपल हाथ: पृथ्वी तत्व, मुड़ी हुई हृदय रेखा, सीधी मस्तिष्क रेखा" : "Sample hand: Earth type, curved heart line, straight head line"}</p>
        {REPORT_SECTIONS.map((sec) => (
          <section key={sec.id} data-reveal style={{ "--lx-ease": "cubic-bezier(0.22, 1, 0.36, 1)" }}>
            <h2>{sec.title[lang]}</h2>
            {sample[sec.id] ? <p>{sample[sec.id]}</p> : <ul>{(hi ? YEARS_HI : YEARS).map(([y, t]) => <li key={y}><strong>{y}</strong>: {t}</li>)}</ul>}
          </section>
        ))}
        <p>{hi ? "हस्तरेखा आत्म-चिंतन की एक परंपरा है, वैज्ञानिक रूप से सिद्ध भविष्यवाणी नहीं।" : "Palm reading is a tradition for reflection, not a scientifically proven prediction."}</p>
        <p><Link href="/get-reading" className="lx-btn" style={{ background: "#f6d77a", color: "#4a0d16" }}>{hi ? "मेरी रीडिंग पाएँ" : "Get My Reading"}</Link></p>
      </main>
      <SiteFooter creators />
    </div>
  );
}
