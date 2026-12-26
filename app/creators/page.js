"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import CreatorMotion from "../components/CreatorMotion";
import { useLang } from "../components/LangProvider";
import { IDEAS } from "./ideas";
import { NOTES, TOPICS, TEXT } from "./text";
import s from "./creators.module.css";

const KEY = "palmara-creator-link";

export default function CreatorsPage() {
  const { lang: site } = useLang();
  const t = TEXT[site];
  const [topic, setTopic] = useState("");
  const [link, setLink] = useState("");
  const [picked, setPicked] = useState(null);
  const found = IDEAS.filter((x) => !topic || x.topics.includes(topic));
  const idea = IDEAS.find((x) => x.id === picked);

  useEffect(() => { try { setLink(localStorage.getItem(KEY) || ""); } catch {} }, []);
  function saveLink(v) { setLink(v); try { localStorage.setItem(KEY, v); } catch {} }
  // Open an idea at its top; go back to where the list was.
  const listY = useRef(0);
  function pick(id) { if (id) listY.current = window.scrollY; setPicked(id); }
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    window.scrollTo({ top: picked ? 0 : listY.current, behavior: "instant" });
  }, [picked]);

  return (
    <div className="theme-dark">
      <SiteHeader />
      <CreatorMotion view={`${site}|${topic}|${picked}`} />
      <main key={`${site}|${picked}`} className={`wrap ${s.main} ${s.enter}`}>
        {idea ? <Idea x={idea} link={link} setLink={saveLink} onBack={() => pick(null)} /> : (
          <>
            <h1>{t.title}</h1>
            <p className={s.lead}>{t.lead}</p>
            <Choice label={t.topic} value={topic} options={[["", t.any], ...Object.entries(TOPICS).map(([v, name]) => [v, name[site]])]} onChange={setTopic} />
            <h2 className={s.count} aria-live="polite">{t.fit(found.length)}</h2>
            <div className={s.cards}>
              {found.map((x) => (
                <button type="button" key={x.id} data-card3d className={s.card} onClick={() => pick(x.id)}>
                  <span className={s.meta}>{x.topics.map((p) => TOPICS[p][site]).join(", ")}</span>
                  <strong>{x.title[site]}</strong>
                  <span>{x.problem[site]}</span>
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

function Idea({ x, link, setLink, onBack }) {
  const { lang: site } = useLang();
  const t = TEXT[site];
  const reply = `Here's your Palmara link: ${link.trim() || "[paste your Palmara link]"}`;
  return (
    <article className={s.script}>
      <button type="button" className={s.plain} onClick={onBack}>← {t.all}</button>
      <h1>{x.title[site]}</h1>
      <p className={s.meta}>{x.topics.map((p) => TOPICS[p][site]).join(", ")}</p>
      {NOTES[x.topics[0]] && <p className={s.note}>{NOTES[x.topics[0]][site]}</p>}
      <div className={s.block} data-reveal>
        <h2>{t.problem}</h2>
        <p className={s.text}>{x.problem[site]}</p>
      </div>
      <div className={s.block} data-reveal>
        <h2>{t.plot}</h2>
        <ol>{x.plot.map((l) => <li key={l.en}><p>{l[site]}</p></li>)}</ol>
      </div>
      <div className={s.block} data-reveal>
        <h2>{t.linkIn}</h2>
        <p className={s.text}>{x.link[site]}</p>
      </div>
      <Feel />
      <Box title={t.auto} text={reply}>
        <label className={s.link}>{t.yourLink}<input type="url" inputMode="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" autoComplete="off" /></label>
      </Box>
      <Box title={t.pick} text={`Idea: ${x.title.en.replace(/"/g, "")}\nOur version in 3 to 5 lines:\nWho is in it:\nHow LINK comes in:`} hint={t.pickHint} />
      <Steps />
    </article>
  );
}

function Feel() {
  const t = TEXT[useLang().lang];
  return (
    <section className={s.steps} data-reveal>
      <h2>{t.feelTitle}</h2>
      <ul>{t.feel.map((x) => <li key={x}>{x}</li>)}</ul>
    </section>
  );
}

function Box({ title, text, hint, children }) {
  return (
    <div className={s.block} data-reveal>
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
    <section className={s.steps} data-reveal>
      <h2>{t.stepsTitle}</h2>
      <ol>{t.steps.map((x) => <li key={x}>{x}</li>)}</ol>
      <p className={s.small}>{t.honest} <Link href="/sample-report">{t.sample}</Link></p>
    </section>
  );
}
