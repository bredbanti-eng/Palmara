"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";
import { useLang } from "../../components/LangProvider";
import Link from "next/link";
import { PRODUCTS, STANDALONE, BUMPS } from "@/lib/products";
import { PRODUCT_COPY } from "@/lib/productCopy";
import { useSavedDetails } from "@/lib/useSavedDetails";
import { useRazorpayCheckout } from "@/lib/useRazorpayCheckout";

function to12(t) {
  if (!t) return null;
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

const GETS = {
  milan: {
    en: ["Your 36-guna Ashtakoota score, part by part", "Mangal Dosha check for both of you", "An 8-part compatibility reading written for the two of you", "Downloadable PDF in the Palmara style"],
    hi: ["आपका 36 गुण अष्टकूट स्कोर, हर हिस्से के साथ", "आप दोनों का मंगल दोष चेक", "आप दोनों के लिए लिखी 8 हिस्सों की अनुकूलता रीडिंग", "पालमारा स्टाइल में डाउनलोड करने लायक PDF"],
  },
  forecast_2027: {
    en: ["All 12 months of 2027, one by one", "Work, money, love and mind for each month", "What each month is best for, and what to watch", "Downloadable PDF"],
    hi: ["2027 के सभी 12 महीने, एक-एक करके", "हर महीने काम, पैसा, प्रेम और मन", "हर महीना किसके लिए सबसे अच्छा है, और किस बात का ध्यान रखें", "डाउनलोड करने लायक PDF"],
  },
  trio: {
    en: ["Love & Marriage: 7 detailed sections", "Money & Wealth: 7 detailed sections", "Career & Purpose: 7 detailed sections", "A practical tip in every section, plus PDFs"],
    hi: ["प्रेम और विवाह: 7 विस्तृत हिस्से", "धन और संपत्ति: 7 विस्तृत हिस्से", "करियर और उद्देश्य: 7 विस्तृत हिस्से", "हर हिस्से में एक काम की सलाह, साथ में PDF"],
  },
  love: { en: ["7 detailed sections on love and marriage", "The kind of partner who suits you", "A practical tip in every section, plus PDF"], hi: ["प्रेम और विवाह पर 7 विस्तृत हिस्से", "कैसा साथी आपके लिए सही है", "हर हिस्से में काम की सलाह, साथ में PDF"] },
  money: { en: ["7 detailed sections on money and wealth", "How you earn best, and your money traps", "A practical tip in every section, plus PDF"], hi: ["धन और संपत्ति पर 7 विस्तृत हिस्से", "आप सबसे अच्छा कैसे कमाते हैं, और पैसों के जाल", "हर हिस्से में काम की सलाह, साथ में PDF"] },
  career: { en: ["7 detailed sections on career and purpose", "Fields and roles that suit you", "A practical tip in every section, plus PDF"], hi: ["करियर और उद्देश्य पर 7 विस्तृत हिस्से", "आपके लिए सही क्षेत्र और काम", "हर हिस्से में काम की सलाह, साथ में PDF"] },
  qpack3: {
    en: ["3 questions to use whenever you like, no expiry", "Each answer is a detailed 5-part reading from your chart", "Ask straight from your report page; download each answer as PDF"],
    hi: ["3 सवाल, जब चाहें तब पूछें, कोई समय-सीमा नहीं", "हर जवाब आपकी कुंडली से 5 हिस्सों में विस्तृत", "अपने रिपोर्ट पेज से सीधे पूछें; हर जवाब PDF में डाउनलोड करें"],
  },
  monthly_year: {
    en: ["A new personal forecast on the 1st of every month, for 12 months", "Built from that month's real planet positions read against your chart", "Work & money, love & family, mind & health, and the best use of the month", "Arrives by email and stays on your report page; one payment, no auto-debit"],
    hi: ["12 महीनों तक, हर महीने की 1 तारीख़ को नया निजी भविष्यफल", "उस महीने के असली ग्रहों को आपकी कुंडली से मिलाकर", "काम और पैसा, प्रेम और परिवार, मन और सेहत, और महीने का सबसे अच्छा इस्तेमाल", "ईमेल पर आता है और रिपोर्ट पेज पर रहता है; एक बार भुगतान, कोई ऑटो-डेबिट नहीं"],
  },
  question: { en: ["A detailed 5-part answer from your birth chart", "Your choices and the next steps, explained simply", "Downloadable PDF"], hi: ["आपकी कुंडली से 5 हिस्सों में विस्तृत जवाब", "आपके विकल्प और अगले कदम, आसान भाषा में", "डाउनलोड करने लायक PDF"] },
};

const T = {
  en: {
    nopalm: "No palm photo needed. Just birth details.",
    you: "Your details",
    partner: "Your partner's details",
    name: "Your name",
    pname: "Partner's name",
    email: "Email (we send your link here)",
    dob: "Date of birth",
    time: "Birth time (optional, makes it more exact)",
    place: "Birth place (city)",
    bride: "Who is the bride?",
    me: "Me",
    them: "My partner",
    q: "Your question",
    qph: "Type your question (5–500 characters)",
    gets: "What you get",
    pay: "Continue to secure payment",
    paying: "Opening secure payment…",
    fill: "Please fill in all the details.",
    honest: "Vedic astrology is a tradition for reflection, not a guaranteed prediction.",
    bad: "This product isn't available.",
    bump: "Add to your order",
    save: "Save",
    later: "later it's",
    also: "You may also like",
    palm: "Palm + Vedic Chart Reading",
    palmLine: "Your palm and birth chart read together: 13 sections, Kundli, life periods, 5 years ahead.",
    see: "See it",
  },
  hi: {
    nopalm: "हथेली की फ़ोटो की ज़रूरत नहीं। सिर्फ़ जन्म की जानकारी।",
    you: "आपकी जानकारी",
    partner: "आपके साथी की जानकारी",
    name: "आपका नाम",
    pname: "साथी का नाम",
    email: "ईमेल (आपका लिंक यहीं भेजेंगे)",
    dob: "जन्म तिथि",
    time: "जन्म समय (वैकल्पिक, इससे रीडिंग और सटीक होती है)",
    place: "जन्म स्थान (शहर)",
    bride: "दुल्हन कौन है?",
    me: "मैं",
    them: "मेरा साथी",
    q: "आपका सवाल",
    qph: "अपना सवाल लिखें (5–500 अक्षर)",
    gets: "आपको क्या मिलेगा",
    pay: "सुरक्षित भुगतान पर जाएँ",
    paying: "सुरक्षित भुगतान खुल रहा है…",
    fill: "कृपया सारी जानकारी भरें।",
    honest: "वैदिक ज्योतिष विचार की परंपरा है, पक्की भविष्यवाणी नहीं।",
    bad: "यह प्रोडक्ट उपलब्ध नहीं है।",
    bump: "अपने ऑर्डर में जोड़ें",
    save: "बचत",
    later: "बाद में",
    also: "आपको ये भी पसंद आ सकते हैं",
    palm: "हथेली + वैदिक कुंडली रीडिंग",
    palmLine: "आपकी हथेली और कुंडली एक साथ: 13 हिस्से, कुंडली, जीवन दशाएँ, अगले 5 साल।",
    see: "देखें",
  },
};

export default function BuyPage({ params }) {
  const item = params.item;
  const router = useRouter();
  const { lang: site } = useLang();
  const lang = site === "hi" ? "hi" : "en";
  const t = T[lang];
  const [me, setMe] = useState({ name: "", email: "", dob: "", time: "", place: "" });
  const [pt, setPt] = useState({ name: "", dob: "", time: "", place: "" });
  const [brideIs, setBrideIs] = useState("partner");
  const [question, setQuestion] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [bumpOn, setBumpOn] = useState(false);
  // Logged in: fill the form, but never over something already typed.
  useSavedDetails((a) => setMe((m) => ({ name: m.name || a.name, email: m.email || a.email, dob: m.dob || a.dob, time: m.time || a.time, place: m.place || a.place })));
  const checkout = useRazorpayCheckout({ reportId: null, name: me.name });

  if (!STANDALONE.includes(item)) {
    return (
      <div className="theme-dark" style={{ minHeight: "100vh" }}>
        <SiteHeader />
        <main className="wrap wrap-narrow" style={{ padding: "60px 20px" }}>
          <p>{t.bad}</p>
        </main>
      </div>
    );
  }
  const copy = PRODUCT_COPY[item][lang];
  const bump = BUMPS[item];
  const total = PRODUCTS[item].price + (bumpOn && bump ? bump.price : 0);
  const others = ["milan", "forecast_2027", "trio", "monthly_year", "qpack3"].filter((x) => x !== item && !(bumpOn && bump?.item === x));

  async function submit(e) {
    e.preventDefault();
    setMsg("");
    if (!me.name || !me.email || !me.dob || !me.place) return setMsg(t.fill);
    let input = null;
    if (item === "milan") {
      if (!pt.name || !pt.dob || !pt.place) return setMsg(t.fill);
      input = { partner: { name: pt.name, dob: pt.dob, birthTime: to12(pt.time), birthTimeUnknown: !pt.time, birthPlace: pt.place }, brideIs };
    }
    if (item === "question") {
      const q = question.trim();
      if (q.length < 5 || q.length > 500) return setMsg(t.qph);
      input = { question: q };
    }
    setBusy(true);
    try {
      const res = await fetch("/api/products/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item, lang, person: { name: me.name, email: me.email, dob: me.dob, birthTime: to12(me.time), birthPlace: me.place } }),
      });
      const data = await res.json();
      if (!res.ok || !data.reportId) {
        setBusy(false);
        return setMsg(data.error || t.fill);
      }
      const result = await checkout.buy({ items: bumpOn && bump ? [item, bump.item] : [item], context: "standalone", input, reportId: data.reportId });
      setBusy(false);
      if (result?.items) router.push(`/report/${data.reportId}`);
      else if (result?.error) setMsg(result.error);
    } catch {
      setBusy(false);
      setMsg(t.fill);
    }
  }

  const field = (label, value, onChange, type = "text", req = true) => (
    <label className="buy-field">
      <span>{label}</span>
      <input type={type} value={value} required={req} onChange={(e) => onChange(e.target.value)} />
    </label>
  );

  return (
    <div className="theme-dark" style={{ minHeight: "100vh" }}>
      <SiteHeader />
      <main className="wrap wrap-narrow buy">
        <div className="fr">
          <header className="fr-cover" style={{ padding: "44px 18px" }}>
            <div className="fr-cover-in">
              <div className="fr-brand">Palmara</div>
              <h1 style={{ fontSize: "clamp(30px,7vw,46px)" }}>{copy.name}</h1>
              <div className="fr-born" style={{ maxWidth: 460, margin: "8px auto 0" }}>{copy.line}</div>
              <div className="buy-price">₹{PRODUCTS[item].price}</div>
              <div className="fr-badge" style={{ display: "inline-block", marginTop: 6 }}>
                <span style={{ fontSize: 15, fontFamily: "inherit" }}>{t.nopalm}</span>
              </div>
            </div>
          </header>

          <div className="fr-card">
            <p className="fr-cardt">{t.gets}</p>
            <ul className="buy-gets">
              {(GETS[item]?.[lang] || []).map((g, i) => (
                <li key={i}>{g}</li>
              ))}
            </ul>
          </div>

          <form className="fr-card buy-form" onSubmit={submit}>
            <p className="fr-cardt">{t.you}</p>
            {field(t.name, me.name, (v) => setMe({ ...me, name: v }))}
            {field(t.email, me.email, (v) => setMe({ ...me, email: v }), "email")}
            {field(t.dob, me.dob, (v) => setMe({ ...me, dob: v }), "date")}
            {field(t.time, me.time, (v) => setMe({ ...me, time: v }), "time", false)}
            {field(t.place, me.place, (v) => setMe({ ...me, place: v }))}

            {item === "milan" && (
              <>
                <p className="fr-cardt" style={{ marginTop: 18 }}>{t.partner}</p>
                {field(t.pname, pt.name, (v) => setPt({ ...pt, name: v }))}
                {field(t.dob, pt.dob, (v) => setPt({ ...pt, dob: v }), "date")}
                {field(t.time, pt.time, (v) => setPt({ ...pt, time: v }), "time", false)}
                {field(t.place, pt.place, (v) => setPt({ ...pt, place: v }))}
                <label className="buy-field">
                  <span>{t.bride}</span>
                  <select value={brideIs} onChange={(e) => setBrideIs(e.target.value)}>
                    <option value="me">{t.me}</option>
                    <option value="partner">{t.them}</option>
                  </select>
                </label>
              </>
            )}

            {item === "question" && (
              <label className="buy-field">
                <span>{t.q}</span>
                <textarea rows={4} maxLength={500} placeholder={t.qph} value={question} onChange={(e) => setQuestion(e.target.value)} />
              </label>
            )}

            {bump && (
              <label className={`buy-bump ${bumpOn ? "on" : ""}`}>
                <input type="checkbox" checked={bumpOn} onChange={(e) => setBumpOn(e.target.checked)} />
                <span className="buy-bump-box">{bumpOn ? "✓" : ""}</span>
                <span className="buy-bump-text">
                  <b>
                    {t.bump}: {PRODUCT_COPY[bump.item][lang].name}
                  </b>
                  <small>{PRODUCT_COPY[bump.item][lang].line}</small>
                </span>
                <span className="buy-bump-price">
                  +₹{bump.price}
                  <s>₹{PRODUCTS[bump.item].price}</s>
                </span>
              </label>
            )}

            {msg && <p className="buy-msg">{msg}</p>}
            <button type="submit" className="lx-btn buy-pay" disabled={busy || checkout.loading}>
              {busy || checkout.loading ? t.paying : `${t.pay} — ₹${total}`}
            </button>
            <p className="fr-small fr-center" style={{ marginTop: 12 }}>{t.honest}</p>
          </form>

          <h3 className="fr-sub">{t.also}</h3>
          <div className="buy-also">
            <Link href="/get-reading" className="buy-also-card hero">
              <b>{t.palm}</b>
              <small>{t.palmLine}</small>
              <span>
                ₹99 <s>₹599</s> →
              </span>
            </Link>
            {others.map((x) => (
              <Link key={x} href={`/buy/${x}`} className="buy-also-card">
                <b>{PRODUCT_COPY[x][lang].name}</b>
                <small>{PRODUCT_COPY[x][lang].line}</small>
                <span>₹{PRODUCTS[x].price} →</span>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
