"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import { useLang } from "../components/LangProvider";
import { SCRIPTS } from "./scripts";
import { FILTERS, TEXT } from "./text";
import s from "./creators.module.css";

const KEY = "palmara-creator-link";
const LANGS = [["hi", "Hinglish"], ["en", "English"]];

export default function CreatorsPage() {
  const { lang: site } = useLang();
  const t = TEXT[site];
  const [filters, setFilters] = useState({ page: "", style: "", length: "" });
  const [lang, setLang] = useState("hi");
  const [link, setLink] = useState("");
  const [picked, setPicked] = useState(null);
  const found = useMemo(() => SCRIPTS.filter((x) =>
    (!filters.page || x.pages.includes(filters.page)) && (!filters.style || x.styles.includes(filters.style)) && (!filters.length || String(x.length) === filters.length)
  ), [filters]);
  const script = SCRIPTS.find((x) => x.id === picked);

  useEffect(() => { try { setLink(localStorage.getItem(KEY) || ""); } catch {} }, []);
  function saveLink(v) { setLink(v); try { localStorage.setItem(KEY, v); } catch {} }
  function pick(id) { setPicked(id); window.scrollTo({ top: 0 }); }

  return (
    <div className="theme-dark">
      <SiteHeader />
      <main className={`wrap ${s.main}`}>
        {script ? <Script x={script} lang={lang} setLang={setLang} link={link} setLink={saveLink} onBack={() => pick(null)} /> : (
          <>
            <h1>{t.title}</h1>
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
            <Steps />
          </>
        )}
      </main>
      <SiteFooter creators />
    </div>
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

function Script({ x, lang, setLang, link, setLink, onBack }) {
  const { lang: site } = useLang();
  const t = TEXT[site];
  const say = lang === "hi" ? 1 : 2;
  const text = x.lines.map((l, i) => `${i + 1}. ${l[say]}\n   Show: ${l[0]}`).join("\n\n");
  const reply = `Here's your Palmara link: ${link.trim() || "[paste your Palmara link]"}`;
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
      <Box title={t.auto} text={reply}>
        <label className={s.link}>{t.yourLink}<input type="url" inputMode="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" autoComplete="off" /></label>
      </Box>
      <Box title={t.pick} text={`We picked "${x.title}" (${x.length} sec, ${lang === "hi" ? "Hinglish" : "English"}).`} hint={t.pickHint} />
      <Steps />
    </article>
  );
}

function Box({ title, text, hint, children }) {
  return (
    <div className={s.block}>
      <div className={s.blockHead}><h2>{title}</h2><Copy text={text} /></div>
      {hint && <p className={s.small}>{hint}</p>}
      {children}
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

function Steps() {
  const t = TEXT[useLang().lang];
  return (
    <section className={s.steps}>
      <h2>{t.stepsTitle}</h2>
      <ol>{t.steps.map((x) => <li key={x}>{x}</li>)}</ol>
      <p className={s.small}>{t.honest} <Link href="/sample-report">{t.sample}</Link></p>
    </section>
  );
}
