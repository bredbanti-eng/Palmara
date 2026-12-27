"use client";

import { useCallback, useEffect, useState } from "react";
import { PRODUCTS } from "@/lib/products";
import { PRODUCT_COPY, UI } from "@/lib/productCopy";
import { getLuckyCard } from "@/lib/lucky";
import { useRazorpayCheckout } from "@/lib/useRazorpayCheckout";

const AI_ITEMS = ["love", "money", "career", "forecast_2027", "milan", "question"];
const OWNED_ORDER = ["mantra", "lucky", "kundli_print", ...AI_ITEMS];

// Post-payment area shown under a paid reading (on the result screen and
// on /report/[id]): what they've bought, opened in place, plus one-click
// extras. Everything is driven by /api/products/owned so a refresh or a
// return visit shows the same thing.
export default function ExtrasPanel({ reportId, lang: rawLang = "en", refreshKey = 0 }) {
  const lang = rawLang === "hi" ? "hi" : "en";
  const u = UI[lang];
  const [owned, setOwned] = useState(null);
  const [openItem, setOpenItem] = useState(null);
  const [texts, setTexts] = useState({}); // item -> { content, facts } | { loading } | { error }
  const [formFor, setFormFor] = useState(null);
  const [partner, setPartner] = useState({ name: "", dob: "", birthTime: "", birthPlace: "" });
  const [question, setQuestion] = useState("");
  const [msg, setMsg] = useState("");
  const [buying, setBuying] = useState(null);

  const checkout = useRazorpayCheckout({ reportId, name: owned?.person?.name || "" });

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/products/owned?reportId=${reportId}`, { cache: "no-store" });
      if (res.ok) setOwned(await res.json());
    } catch {}
  }, [reportId]);

  useEffect(() => {
    if (reportId) load();
  }, [reportId, refreshKey, load]);

  if (!owned?.paid) return null;
  const has = (id) => owned.items.includes(id);
  const person = owned.person || {};

  async function openAi(item) {
    if (openItem === item) return setOpenItem(null);
    setOpenItem(item);
    const cached = owned.content?.[item]?.[lang];
    if (cached) {
      setTexts((t) => ({ ...t, [item]: { content: cached, facts: owned.content?.[item]?.facts } }));
      return;
    }
    if (texts[item]?.content && texts[item].lang === lang) return;
    setTexts((t) => ({ ...t, [item]: { loading: true } }));
    try {
      const res = await fetch("/api/products/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId, item, lang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "error");
      setTexts((t) => ({ ...t, [item]: { content: data.content, facts: data.facts, lang } }));
    } catch (e) {
      setTexts((t) => ({ ...t, [item]: { error: e.message } }));
    }
  }

  async function downloadPdf(item) {
    const content = texts[item]?.content;
    if (!content) return;
    const { generateExtraPdf } = await import("@/lib/generateReportPdf");
    await generateExtraPdf({ name: person.name, extra: content, lang, fileName: `Palmara-${item}` });
  }

  async function downloadKundli() {
    const { generateKundliPdf } = await import("@/lib/generateReportPdf");
    await generateKundliPdf({ name: person.name, chart: person.chart, lang, birth: { dob: person.dob, time: person.time, place: person.place } });
  }

  async function downloadLucky() {
    const card = getLuckyCard(person.chart);
    if (!card) return;
    const { downloadLuckyCard } = await import("@/lib/luckyCardImage");
    await downloadLuckyCard({ name: person.name, card, lang });
  }

  async function buy(item) {
    setMsg("");
    let input = null;
    if (PRODUCTS[item].needs === "partner") {
      if (formFor !== item) return setFormFor(item);
      if (!partner.name.trim() || !partner.dob || !partner.birthPlace.trim()) return setMsg(lang === "hi" ? "साथी का नाम, जन्म तिथि और स्थान भरें।" : "Please fill partner's name, date of birth and place.");
      input = { partner: { ...partner, birthTimeUnknown: !partner.birthTime } };
    }
    if (PRODUCTS[item].needs === "question") {
      if (formFor !== item) return setFormFor(item);
      const q = question.trim();
      if (q.length < 5 || q.length > 500) return setMsg(u.question_ph);
      input = { question: q };
    }
    setBuying(item);
    const result = await checkout.buy({ items: [item], context: "upsell", input });
    setBuying(null);
    if (result?.error) return setMsg(result.error);
    if (result?.items) {
      setFormFor(null);
      setMsg(u.paid_ok);
      await load();
      const first = result.items.find((x) => AI_ITEMS.includes(x));
      if (first) openAi(first);
    }
  }

  const ownedExtras = OWNED_ORDER.filter(has);
  const lucky = has("lucky") ? getLuckyCard(person.chart) : null;

  const trioOwnedAny = ["love", "money", "career"].some(has);
  const upsells = [
    ...(!trioOwnedAny ? ["trio"] : []),
    ...["love", "money", "career"].filter((x) => !has(x)),
    "forecast_2027",
    "milan",
    "question",
    "lucky",
    "kundli_print",
    "mantra",
  ].filter((x) => !has(x) || x === "question" || x === "milan");
  // question and milan can be bought again (a new question / another partner)
  const singleWorth = ["love", "money", "career"].reduce((s, x) => s + PRODUCTS[x].price, 0);

  return (
    <div className="extras">
      {ownedExtras.length > 0 && (
        <section className="extras-block">
          <h3 className="extras-title">{u.extras_title}</h3>
          {ownedExtras.map((id) => (
            <div key={id} className="extra-item">
              <div className="extra-head">
                <div>
                  <div className="extra-name">{PRODUCT_COPY[id][lang].name}</div>
                  {id === "question" && owned.inputs?.question?.question && <div className="extra-line">“{owned.inputs.question.question}”</div>}
                  {id === "milan" && owned.inputs?.milan?.partner?.name && <div className="extra-line">{person.name} + {owned.inputs.milan.partner.name}</div>}
                </div>
                {id === "mantra" && (
                  <a className="lx-btn extra-btn" href="/mantra-companion.pdf" download>{u.download_pdf}</a>
                )}
                {id === "kundli_print" && (
                  <button className="lx-btn extra-btn" onClick={downloadKundli}>{u.download_pdf}</button>
                )}
                {id === "lucky" && lucky && (
                  <button className="lx-btn extra-btn" onClick={downloadLucky}>{u.download}</button>
                )}
                {AI_ITEMS.includes(id) && (
                  <button className="lx-btn extra-btn" onClick={() => openAi(id)}>{openItem === id ? u.hide : u.open}</button>
                )}
              </div>

              {id === "lucky" && lucky && (
                <div className="lucky-mini">
                  <span className="lucky-swatch" style={{ background: lucky.hex }}>{lucky.number}</span>
                  <dl>
                    <dt>{u.lucky_colour}</dt><dd>{lucky.colour[lang]}</dd>
                    <dt>{u.lucky_day}</dt><dd>{lucky.day[lang]}</dd>
                    <dt>{u.lucky_gem}</dt><dd>{lucky.gem[lang]}</dd>
                    <dt>{u.lucky_direction}</dt><dd>{lucky.direction[lang]}</dd>
                  </dl>
                  <p className="extra-note">{u.lucky_note}</p>
                </div>
              )}

              {openItem === id && AI_ITEMS.includes(id) && (
                <div className="extra-body">
                  {texts[id]?.loading && <p className="extra-wait"><span className="spinner" /> {u.writing}</p>}
                  {texts[id]?.error && (
                    <p className="extra-wait">
                      {texts[id].error} <button className="extra-link" onClick={() => { setOpenItem(null); setTimeout(() => openAi(id), 0); }}>{u.retry}</button>
                    </p>
                  )}
                  {texts[id]?.content && <ExtraContent item={id} c={texts[id].content} facts={texts[id].facts} u={u} lang={lang} />}
                  {texts[id]?.content && (
                    <button className="lx-btn extra-btn extra-btn--ghost" onClick={() => downloadPdf(id)}>{u.download_pdf}</button>
                  )}
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {upsells.length > 0 && (
        <section className="extras-block">
          <h3 className="extras-title">{u.more_title}</h3>
          <p className="extras-sub">{u.more_sub}</p>
          {msg && <p className="extras-msg">{msg}</p>}
          <div className="upsell-grid">
            {upsells.map((id) => (
              <div key={id} className={`upsell-tile ${id === "trio" ? "upsell-tile--hero" : ""}`}>
                <div className="upsell-name">{PRODUCT_COPY[id][lang].name}</div>
                <div className="upsell-line">{PRODUCT_COPY[id][lang].line}</div>

                {formFor === id && id === "milan" && (
                  <div className="upsell-form">
                    <input placeholder={u.partner_name} value={partner.name} onChange={(e) => setPartner({ ...partner, name: e.target.value })} />
                    <label>{u.partner_dob}<input type="date" value={partner.dob} onChange={(e) => setPartner({ ...partner, dob: e.target.value })} /></label>
                    <label>{u.partner_time}<input type="time" value={partner.birthTime} onChange={(e) => setPartner({ ...partner, birthTime: e.target.value })} /></label>
                    <input placeholder={u.partner_place} value={partner.birthPlace} onChange={(e) => setPartner({ ...partner, birthPlace: e.target.value })} />
                  </div>
                )}
                {formFor === id && id === "question" && (
                  <div className="upsell-form">
                    <textarea rows={3} maxLength={500} placeholder={u.question_ph} value={question} onChange={(e) => setQuestion(e.target.value)} />
                  </div>
                )}

                <div className="upsell-foot">
                  <span className="upsell-price">
                    {id === "trio" && <s>₹{singleWorth}</s>} ₹{PRODUCTS[id].price}
                  </span>
                  <button className="lx-btn extra-btn" disabled={checkout.loading} onClick={() => buy(id)}>
                    {buying === id ? <span className="spinner spinner--on-dark" /> : u.buy}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ExtraContent({ item, c, facts, u, lang }) {
  const dosha = (m) => (m ? `${m.present ? u.mangal_yes : u.mangal_no} (${u.mars_in} ${m.house})` : u.mangal_unknown);
  return (
    <div className="extra-content">
      <h4>{c.title}</h4>
      {c.intro && <p className="extra-intro">{c.intro}</p>}
      {item === "milan" && facts && (
        <div className="milan-facts">
          <div><b>{u.you}</b>: {facts.youMoon || "—"} · {dosha(facts.youMangal)}</div>
          <div><b>{lang === "hi" ? "साथी" : "Partner"}</b>: {facts.partnerMoon || "—"} · {dosha(facts.partnerMangal)}</div>
          <p className="extra-note">{u.milan_note}</p>
        </div>
      )}
      {(c.sections || []).map((s, i) => (
        <div key={i} className="extra-sec">
          <h5>{s.heading}</h5>
          <p>{s.body}</p>
        </div>
      ))}
      {(c.months || []).map((m, i) => (
        <div key={i} className="extra-sec">
          <h5>{m.month}: {m.theme}</h5>
          <p>{m.focus}</p>
          <p className="extra-care">{m.care}</p>
        </div>
      ))}
      {c.closing && <p className="extra-intro">{c.closing}</p>}
    </div>
  );
}
