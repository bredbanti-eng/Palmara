"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import SiteHeader from "../components/SiteHeader";
import { useLang } from "../components/LangProvider";
import { FILTERS, TEXT } from "./text";
import s from "./creators.module.css";

const KEY = "palmara-creator-code";
const LANGS = [["hi", "Hinglish"], ["en", "English"]];
const store = {
  get: () => { try { return sessionStorage.getItem(KEY) || ""; } catch { return ""; } },
  set: (v) => { try { v ? sessionStorage.setItem(KEY, v) : sessionStorage.removeItem(KEY); } catch {} },
};

export default function CreatorsPage() {
  const [code, setCode] = useState("");
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { lang } = useLang();
  const t = TEXT[lang];

  async function open(value) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/creators", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: value }) });
      const json = await res.json();
      if (!res.ok) { store.set(""); setError(res.status === 401 ? "wrong" : "failed"); setBusy(false); return; }
      store.set(value);
      setData(json);
    } catch {
      setError("failed");
    }
    setBusy(false);
  }
  useEffect(() => { const saved = store.get(); if (saved) open(saved); }, []);

  return (
    <div className="theme-dark">
      <SiteHeader />
      <main className={`wrap ${s.main}`}>
        {data ? <Library data={data} onExit={() => { store.set(""); setData(null); setCode(""); }} /> : (
          <form className={s.gate} onSubmit={(e) => { e.preventDefault(); if (code.trim()) open(code.trim()); }}>
            <h1>{t.gateTitle}</h1>
            <p>{t.gateText}</p>
            <label htmlFor="code">{t.code}</label>
            <input id="code" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-describedby="code-error" />
            <button className="lx-btn" disabled={busy}>{busy ? t.opening : t.open}</button>
            <p id="code-error" role="alert" className={s.error}>{error && t[error]}</p>
            <p className={s.small}>{t.noCode}</p>
          </form>
        )}
      </main>
    </div>
  );
}

function Library({ data, onExit }) {
  const { creator, scripts } = data;
  const [filters, setFilters] = useState({ page: "", style: "", length: "" });
  const { lang: site } = useLang();
  const t = TEXT[site];
  const [lang, setLang] = useState("hi");
  const [picked, setPicked] = useState(null);
  const found = useMemo(() => scripts.filter((x) =>
    (!filters.page || x.pages.includes(filters.page)) && (!filters.style || x.styles.includes(filters.style)) && (!filters.length || String(x.length) === filters.length)
  ), [scripts, filters]);
  const script = scripts.find((x) => x.id === picked);

  function pick(id) { setPicked(id); window.scrollTo({ top: 0 }); }
  if (script) return <Script x={script} lang={lang} setLang={setLang} creator={creator} onBack={() => pick(null)} />;

  return (
    <>
      <div className={s.top}>
        <h1>{t.hello(creator.name)}</h1>
        <button type="button" className={s.plain} onClick={onExit}>{t.logout}</button>
      </div>
      <p className={s.lead}>{t.lead}</p>
      {FILTERS.map(([key, label, options]) => (
        <Choice key={key} label={label[site]} value={filters[key]} options={[["", t.any], ...Object.entries(options).map(([v, o]) => [v, o[site]])]} onChange={(v) => setFilters({ ...filters, [key]: v })} />
      ))}
      <h2 className={s.count} aria-live="polite">{t.fit(found.length)}</h2>
      {found.length === 0 && <p>{t.none}</p>}
      <div className={s.cards}>
        {found.map((x) => (
          <button type="button" key={x.id} className={s.card} onClick={() => pick(x.id)}>
            <span className={s.meta}>{FILTERS[2][2][x.length][site]} · {x.pages.map((p) => FILTERS[0][2][p][site]).join(", ")}</span>
            <strong>{x.title}</strong>
            <span>&ldquo;{x.lines[0][1]}&rdquo;</span>
          </button>
        ))}
      </div>
      <Steps creator={creator} />
    </>
  );
}

function Choice({ label, value, options, onChange }) {
  return (
    <div className={s.choice} role="group" aria-label={label}>
      <span>{label}</span>
      <div>{options.map(([v, text]) => <button type="button" key={v} aria-pressed={v === value} onClick={() => onChange(v)}>{text}</button>)}</div>
    </div>
  );
}

function Script({ x, lang, setLang, creator, onBack }) {
  const { lang: site } = useLang();
  const t = TEXT[site];
  const say = lang === "hi" ? 1 : 2;
  const link = creator.link || "[your Palmara link]";
  const text = x.lines.map((l, i) => `${i + 1}. ${l[say]}\n   Show: ${l[0]}`).join("\n\n");
  const reply = `Here's your Palmara link: ${link}`;
  return (
    <article className={s.script}>
      <button type="button" className={s.plain} onClick={onBack}>← {t.all}</button>
      <h1>{x.title}</h1>
      <p className={s.meta}>{FILTERS[2][2][x.length][site]} · {x.styles.map((v) => FILTERS[1][2][v][site]).join(", ")}</p>
      {x.note && <p className={s.note}>{x.note}</p>}
      <Choice label={t.scriptLang} value={lang} options={LANGS} onChange={setLang} />
      <div className={s.block}>
        <div className={s.blockHead}><h2>{t.script}</h2><Copy text={text} /></div>
        <ol>{x.lines.map((l, i) => <li key={i}><p>{l[say]}</p><span>{t.show}: {l[0]}</span></li>)}</ol>
      </div>
      <Box title={t.caption} text={`${x.caption}\n\nPaid partnership with @thepalmara`} />
      <Box title={t.auto} text={reply} />
      <Box title={t.pick} text={`We picked "${x.title}" (${x.length} sec, ${lang === "hi" ? "Hinglish" : "English"}).`} hint={t.pickHint} />
      <Steps creator={creator} />
    </article>
  );
}

function Box({ title, text, hint }) {
  return (
    <div className={s.block}>
      <div className={s.blockHead}><h2>{title}</h2><Copy text={text} /></div>
      {hint && <p className={s.small}>{hint}</p>}
      <p className={s.text}>{text}</p>
    </div>
  );
}

function Copy({ text }) {
  const t = TEXT[useLang().lang];
  const [state, setState] = useState("copy");
  async function copy() {
    let ok = true;
    try { await navigator.clipboard.writeText(text); } catch {
      const el = document.createElement("textarea");
      el.value = text;
      document.body.appendChild(el);
      el.select();
      ok = document.execCommand("copy");
      el.remove();
    }
    setState(ok ? "copied" : "manual");
    setTimeout(() => setState("copy"), 1800);
  }
  return <button type="button" className={s.copy} onClick={copy}>{t[state]}</button>;
}

function Steps({ creator }) {
  const t = TEXT[useLang().lang];
  return (
    <section className={s.steps}>
      <h2>{t.stepsTitle}</h2>
      <ol>{t.steps.map((x) => <li key={x}>{x}</li>)}</ol>
      <p className={s.small}>{t.honest} <Link href="/sample-report">{t.sample}</Link></p>
      <p className={s.links}>
        {creator.link && <a href={creator.link} target="_blank" rel="noopener noreferrer">{t.link}</a>}
        {creator.dashboard && <a href={creator.dashboard} target="_blank" rel="noopener noreferrer">{t.track}</a>}
        <Link href="/creators/terms">{t.terms}</Link>
      </p>
    </section>
  );
}
