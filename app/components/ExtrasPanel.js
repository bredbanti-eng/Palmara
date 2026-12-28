"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PRODUCTS } from "@/lib/products";
import { PRODUCT_COPY, UI } from "@/lib/productCopy";
import { getLuckyCard } from "@/lib/lucky";
import { useRazorpayCheckout } from "@/lib/useRazorpayCheckout";
import { KOOTA_LABELS } from "@/lib/gunaMilan";
import { shareStarCard, shareMilanCard } from "@/lib/shareCards";

// <input type="time"> gives "18:05"; the chart code reads "6:05 PM".
function to12(t) {
  if (!t) return null;
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

const AI_ITEMS = ["love", "money", "career", "forecast_2027", "milan", "question"];
const OWNED_ORDER = ["audio", "mantra", "lucky", "kundli_print", ...AI_ITEMS.filter((x) => x !== "question"), "second_person"];
import { monthKey, monthLabel } from "@/lib/monthlyForecastClient";

// Post-payment area shown under a paid reading (on the result screen and
// on /report/[id]): what they've bought, opened in place, plus one-click
// extras. Everything is driven by /api/products/owned so a refresh or a
// return visit shows the same thing.
export default function ExtrasPanel({ reportId, lang: rawLang = "en", refreshKey = 0, autoOpen = false }) {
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
  const [brideIs, setBrideIs] = useState("partner");
  const [audio, setAudio] = useState(null); // { loading } | { url } | { script } | { error }
  const [speaking, setSpeaking] = useState(false);
  const [copied, setCopied] = useState(null);
  const [packQ, setPackQ] = useState("");
  const [asking, setAsking] = useState(false);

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

  const autoOpened = useRef(false);
  useEffect(() => {
    if (!autoOpen || autoOpened.current || !owned?.items) return;
    autoOpened.current = true;
    const first = AI_ITEMS.find((x) => x !== "question" && owned.items.includes(x));
    if (first) return openAi(first);
    if (owned.monthly) {
      const m = monthKey();
      return openAi("monthly", { key: `m:${m}`, month: m });
    }
    const q = (owned.questions || [])[0];
    if (q) openAi("question", { key: `q:${q.id}`, purchaseId: q.id });
  }, [owned, autoOpen]);

  const chartOnly = owned?.kind === "chart";
  if (!owned || (!owned.paid && !(chartOnly && owned.items.length))) return null;
  const has = (id) => owned.items.includes(id);
  const person = owned.person || {};

  async function openAi(item, opts = {}) {
    const key = opts.key || item;
    if (openItem === key) return setOpenItem(null);
    setOpenItem(key);
    if (key !== item) {
      if (texts[key]?.content && texts[key].lang === lang) return;
      setTexts((t) => ({ ...t, [key]: { loading: true } }));
      try {
        const res = await fetch("/api/products/content", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reportId, item, lang, purchaseId: opts.purchaseId, month: opts.month }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error === "expired" ? u.expired : data.error || "error");
        setTexts((t) => ({ ...t, [key]: { content: data.content, facts: data.facts, lang } }));
      } catch (e) {
        setTexts((t) => ({ ...t, [key]: { error: e.message } }));
      }
      return;
    }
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

  async function downloadPdf(item, key = item) {
    const content = texts[key]?.content;
    if (!content) return;
    const { generateThemedExtraPdf } = await import("@/lib/fullReportPdf");
    await generateThemedExtraPdf({
      name: person.name,
      extra: content,
      facts: texts[key]?.facts,
      lang,
      fileName: `Palmara-${key.replace(/[^a-z0-9-]/gi, "-")}`,
      heading: (PRODUCT_COPY[item] || PRODUCT_COPY.monthly_year)[lang].name,
    });
  }

  async function downloadKundli() {
    const { generateThemedKundliPdf } = await import("@/lib/fullReportPdf");
    await generateThemedKundliPdf({ name: person.name, chart: person.chart, lang, birth: { dob: person.dob, time: person.time, place: person.place } });
  }

  async function downloadLucky() {
    const card = getLuckyCard(person.chart);
    if (!card) return;
    const { downloadLuckyCard } = await import("@/lib/luckyCardImage");
    await downloadLuckyCard({ name: person.name, card, lang });
  }

  async function loadAudio() {
    setAudio({ loading: true });
    try {
      const res = await fetch("/api/products/audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId, lang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "error");
      setAudio(data.url ? { url: data.url } : { script: data.script });
    } catch (e) {
      setAudio({ error: e.message });
    }
  }

  // Fallback when recorded audio couldn't be made: read the script aloud
  // with the phone/laptop's own voice.
  function speak(text) {
    if (!("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      return setSpeaking(false);
    }
    const ut = new SpeechSynthesisUtterance(text);
    ut.lang = lang === "hi" ? "hi-IN" : "en-IN";
    ut.rate = 0.95;
    ut.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(ut);
    setSpeaking(true);
  }

  async function copyGift(id) {
    const link = `${window.location.origin}/get-reading?credit=${id}`;
    try {
      await navigator.clipboard.writeText(link);
    } catch {}
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  }

  async function buy(item) {
    setMsg("");
    let input = null;
    if (PRODUCTS[item].needs === "partner") {
      if (formFor !== item) return setFormFor(item);
      if (!partner.name.trim() || !partner.dob || !partner.birthPlace.trim()) return setMsg(lang === "hi" ? "साथी का नाम, जन्म तिथि और स्थान भरें।" : "Please fill partner's name, date of birth and place.");
      input = { partner: { ...partner, birthTime: to12(partner.birthTime), birthTimeUnknown: !partner.birthTime }, brideIs };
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

  async function askWithCredit() {
    const q = packQ.trim();
    if (q.length < 5 || q.length > 500) return setMsg(u.question_ph);
    setAsking(true);
    setMsg("");
    try {
      const res = await fetch("/api/products/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reportId, question: q }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "error");
      setPackQ("");
      await load();
      openAi("question", { key: `q:${data.purchaseId}`, purchaseId: data.purchaseId });
    } catch (e) {
      setMsg(e.message);
    }
    setAsking(false);
  }

  const renderAiBody = (key, item) =>
    openItem === key && (
      <div className="extra-body">
        {texts[key]?.loading && (
          <p className="extra-wait">
            <span className="spinner" /> {u.writing}
          </p>
        )}
        {texts[key]?.error && <p className="extra-wait">{texts[key].error}</p>}
        {texts[key]?.content && <ExtraContent item={item} c={texts[key].content} facts={texts[key].facts} u={u} lang={lang} onShareMilan={shareMilan} />}
        {texts[key]?.content && (
          <button className="lx-btn extra-btn extra-btn--ghost" onClick={() => downloadPdf(item, key)}>
            {u.download_pdf}
          </button>
        )}
      </div>
    );

  const questions = owned.questions || [];
  const thisMonth = monthKey();
  const monthsShown = owned.monthly ? [thisMonth, ...(owned.monthly.months || []).filter((m) => m !== thisMonth)] : [];

  const ownedExtras = OWNED_ORDER.filter(has);
  const lucky = has("lucky") ? getLuckyCard(person.chart) : null;

  const trioOwnedAny = ["love", "money", "career"].some(has);
  const upsells = [
    ...(!trioOwnedAny ? ["trio"] : []),
    ...["love", "money", "career"].filter((x) => !has(x)),
    "forecast_2027",
    "milan",
    "monthly_year",
    "qpack3",
    "question",
    "audio",
    "second_person",
    "lucky",
    "kundli_print",
    "mantra",
  ].filter((x) => (!has(x) || PRODUCTS[x].repeatable) && !(chartOnly && x === "audio"));
  // repeatable ones (question, milan, gift reading) can be bought again
  const singleWorth = ["love", "money", "career"].reduce((s, x) => s + PRODUCTS[x].price, 0);

  const milanNames = [person.name, owned.inputs?.milan?.partner?.name];
  const shareMilan = (facts) => shareMilanCard({ guna: facts?.guna, names: milanNames, lang });

  return (
    <div className="extras">
      {chartOnly && person.chart?.nakshatra && (
        <div className="fr-share extras-share">
          <div>
            <b>{u.star_card}</b>
            <span>{u.star_card_line}</span>
          </div>
          <button className="fr-gold" onClick={() => shareStarCard({ chart: person.chart, lang })}>
            {u.share_card}
          </button>
        </div>
      )}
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
                {id === "audio" && !audio?.url && !audio?.script && (
                  <button className="lx-btn extra-btn" disabled={audio?.loading} onClick={loadAudio}>{u.listen}</button>
                )}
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

              {id === "audio" && audio && (
                <div className="extra-body">
                  {audio.loading && <p className="extra-wait"><span className="spinner" /> {u.preparing_audio}</p>}
                  {audio.error && <p className="extra-wait">{audio.error} <button className="extra-link" onClick={loadAudio}>{u.retry}</button></p>}
                  {audio.url && (
                    <>
                      <audio className="extra-audio" controls preload="metadata" src={audio.url} />
                      <a className="extra-link" href={audio.url} download="Palmara-audio-reading.wav">{u.download_audio}</a>
                    </>
                  )}
                  {audio.script && (
                    <button className="lx-btn extra-btn" onClick={() => speak(audio.script)}>{speaking ? u.stop : u.device_voice}</button>
                  )}
                </div>
              )}

              {id === "second_person" && (
                <div className="extra-body">
                  <p className="extra-note">{u.gift_ready}</p>
                  {(owned.credits || []).map((c, i) => (
                    <div key={c.id} className="gift-row">
                      <span>#{i + 1}</span>
                      {c.used ? (
                        <span className="extra-line">{u.gift_used}</span>
                      ) : (
                        <button className="lx-btn extra-btn" onClick={() => copyGift(c.id)}>{copied === c.id ? u.copied : u.copy_link}</button>
                      )}
                    </div>
                  ))}
                </div>
              )}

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
                  {texts[id]?.content && <ExtraContent item={id} c={texts[id].content} facts={texts[id].facts} u={u} lang={lang} onShareMilan={shareMilan} />}
                  {texts[id]?.content && (
                    <button className="lx-btn extra-btn extra-btn--ghost" onClick={() => downloadPdf(id)}>{u.download_pdf}</button>
                  )}
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {(owned.monthly || has("qpack3") || questions.length > 0) && (
        <section className="extras-block">
          {owned.monthly && (
            <div className="extra-item">
              <div className="extra-head">
                <div>
                  <div className="extra-name">{PRODUCT_COPY.monthly_year[lang].name}</div>
                  {owned.monthly.validUntil && (
                    <div className="extra-line">
                      {u.active_until} {new Date(owned.monthly.validUntil).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric" })}
                    </div>
                  )}
                </div>
              </div>
              {monthsShown.map((m) => (
                <div key={m} className="extra-subitem">
                  <div className="extra-head">
                    <div className="extra-line">{monthLabel(m, lang)}</div>
                    <button className="lx-btn extra-btn" onClick={() => openAi("monthly", { key: `m:${m}`, month: m })}>
                      {openItem === `m:${m}` ? u.hide : u.open}
                    </button>
                  </div>
                  {renderAiBody(`m:${m}`, "monthly")}
                </div>
              ))}
              <p className="extra-note">{u.monthly_note}</p>
            </div>
          )}

          {(has("qpack3") || questions.length > 0) && (
            <div className="extra-item">
              <div className="extra-name">{u.your_questions}</div>
              {has("qpack3") && (
                <p className="extra-line" style={{ marginTop: 4 }}>
                  {owned.qLeft > 0 ? u.q_left.replace("{n}", owned.qLeft) : u.q_none}
                </p>
              )}
              {owned.qLeft > 0 && (
                <div className="upsell-form" style={{ marginBottom: 10 }}>
                  <textarea rows={3} maxLength={500} placeholder={u.question_ph} value={packQ} onChange={(e) => setPackQ(e.target.value)} />
                  <button className="lx-btn extra-btn" disabled={asking} onClick={askWithCredit}>
                    {asking ? <span className="spinner spinner--on-dark" /> : u.ask_now}
                  </button>
                </div>
              )}
              {msg && <p className="extras-msg">{msg}</p>}
              {questions.map((q) => (
                <div key={q.id} className="extra-subitem">
                  <div className="extra-head">
                    <div className="extra-line">“{q.question}”</div>
                    <button className="lx-btn extra-btn" onClick={() => openAi("question", { key: `q:${q.id}`, purchaseId: q.id })}>
                      {openItem === `q:${q.id}` ? u.hide : u.open}
                    </button>
                  </div>
                  {renderAiBody(`q:${q.id}`, "question")}
                </div>
              ))}
            </div>
          )}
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
                    <label>{u.bride_label}
                      <select value={brideIs} onChange={(e) => setBrideIs(e.target.value)}>
                        <option value="me">{u.bride_me}</option>
                        <option value="partner">{u.bride_partner}</option>
                      </select>
                    </label>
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

function ExtraContent({ item, c, facts, u, lang, onShareMilan }) {
  const dosha = (m) => (m ? `${m.present ? u.mangal_yes : u.mangal_no} (${u.mars_in} ${m.house})` : u.mangal_unknown);
  const tipLabel = item === "monthly" ? (lang === "hi" ? "इस महीने करें" : "This month") : lang === "hi" ? "इस हफ़्ते करें" : "Try this week";
  const bestLabel = lang === "hi" ? "किसके लिए सबसे अच्छा" : "Best for";
  return (
    <div className="fr fr-extra">
      <h2 className="fr-extra-title">{c.title}</h2>
      {c.intro && <div className="fr-quote fr-extra-intro"><Paras text={c.intro} /></div>}
      {item === "milan" && facts?.guna && (
        <div className="fr-card">
          <div className="guna-top">
            <span className="guna-score">
              {facts.guna.total}
              <small>/36</small>
            </span>
            <span>
              <b>{u.guna_title}</b>
              <br />
              {u[`guna_${facts.guna.band}`]}
            </span>
          </div>
          {Object.entries(facts.guna.scores).map(([k, v]) => (
            <div key={k} className="fr-gbar">
              <span>{KOOTA_LABELS[k][lang]}</span>
              <div>
                <i style={{ width: `${(v / facts.guna.max[k]) * 100}%` }} />
              </div>
              <b>
                {v}/{facts.guna.max[k]}
              </b>
            </div>
          ))}
          {(facts.guna.nadiDosha || facts.guna.bhakootDosha) && (
            <p className="fr-small">{[facts.guna.nadiDosha && u.nadi_dosha, facts.guna.bhakootDosha && u.bhakoot_dosha].filter(Boolean).join(" · ")}</p>
          )}
          <p className="fr-small">{u.guna_note}</p>
          {onShareMilan && (
            <button className="fr-gold extras-share-btn" onClick={() => onShareMilan(facts)}>
              {u.share_score}
            </button>
          )}
        </div>
      )}
      {item === "milan" && facts && (
        <div className="fr-card">
          <p className="fr-small" style={{ fontSize: "15px !important" }}>
            <b>{u.you}</b>: {facts.youMoon || "—"} · {dosha(facts.youMangal)}
          </p>
          <p className="fr-small">
            <b>{lang === "hi" ? "साथी" : "Partner"}</b>: {facts.partnerMoon || "—"} · {dosha(facts.partnerMangal)}
          </p>
          <p className="fr-small">{u.milan_note}</p>
        </div>
      )}
      {(c.sections || []).map((s, i) => (
        <section key={i} className="fr-extra-sec">
          <div className="fr-eyebrow">{String(i + 1).padStart(2, "0")}</div>
          <h3 className="fr-extra-h">{s.heading}</h3>
          <Paras text={s.body} />
          {s.tip && (
            <div className="fr-tip">
              <strong>{tipLabel}</strong>
              <p>{s.tip}</p>
            </div>
          )}
        </section>
      ))}
      {c.months?.length > 0 && (
        <div className="fr-timeline">
          {c.months.map((m, i) => (
            <div key={i} className="fr-year">
              <h3>{m.month}</h3>
              <div className="fr-theme">{m.theme}</div>
              <Paras text={m.focus} />
              {m.bestFor && (
                <div className="fr-tip">
                  <strong>{bestLabel}</strong>
                  <p>{m.bestFor}</p>
                </div>
              )}
              <p className="fr-small">{m.care}</p>
            </div>
          ))}
        </div>
      )}
      {c.closing && (
        <div className="fr-closing">
          <Paras text={c.closing} />
          <div className="fr-sign">— Palmara</div>
        </div>
      )}
    </div>
  );
}

function Paras({ text, className }) {
  return String(text || "")
    .split(/\n\s*\n/)
    .filter((t) => t.trim())
    .map((t, i) => (
      <p key={i} className={className}>
        {t.trim()}
      </p>
    ));
}
