"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import s from "./creators.module.css";

const KEY = "palmara-creator-code";
const FILTERS = [
  ["page", "Your page", { couple: "Couple", comedy: "Comedy", shayari: "Shayari", astrology: "Astrology", bhakti: "Bhakti", students: "Students" }],
  ["style", "Reel style", { camera: "On camera", voice: "Voice-over", text: "Text only" }],
  ["length", "Length", { 15: "15 sec", 30: "30 sec", 60: "60 sec" }],
];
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

  async function open(value) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/creators", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: value }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      store.set(value);
      setData(json);
    } catch (err) {
      store.set("");
      setError(err.message || "Something went wrong. Please try again.");
    }
    setBusy(false);
  }
  useEffect(() => { const saved = store.get(); if (saved) open(saved); }, []);

  return (
    <div className="theme-dark">
      <header className="site-header"><div className="wrap header-inner"><Link href="/" className="wordmark">Palmara</Link></div></header>
      <main className={`wrap ${s.main}`}>
        {data ? <Library data={data} onExit={() => { store.set(""); setData(null); setCode(""); }} /> : (
          <form className={s.gate} onSubmit={(e) => { e.preventDefault(); if (code.trim()) open(code.trim()); }}>
            <h1>Palmara creators</h1>
            <p>Enter the access code we sent you to open your script library.</p>
            <label htmlFor="code">Access code</label>
            <input id="code" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-describedby="code-error" />
            <button className="lx-btn" disabled={busy}>{busy ? "Opening…" : "Open library"}</button>
            <p id="code-error" role="alert" className={s.error}>{error}</p>
            <p className={s.small}>No code yet? Write to hello@palmara.in.</p>
          </form>
        )}
      </main>
    </div>
  );
}

function Library({ data, onExit }) {
  const { creator, scripts } = data;
  const [filters, setFilters] = useState({ page: "", style: "", length: "" });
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
        <h1>Hi {creator.name}, pick your script</h1>
        <button type="button" className={s.plain} onClick={onExit}>Log out</button>
      </div>
      <p className={s.lead}>Tell us about your page and we&apos;ll show the scripts that fit.</p>
      {FILTERS.map(([key, label, options]) => (
        <Choice key={key} label={label} value={filters[key]} options={[["", "Any"], ...Object.entries(options)]} onChange={(v) => setFilters({ ...filters, [key]: v })} />
      ))}
      <h2 className={s.count} aria-live="polite">{found.length === 1 ? "1 script fits" : `${found.length} scripts fit`}</h2>
      {found.length === 0 && <p>Nothing matches all three. Set one of them to &quot;Any&quot; to see more.</p>}
      <div className={s.cards}>
        {found.map((x) => (
          <button type="button" key={x.id} className={s.card} onClick={() => pick(x.id)}>
            <span className={s.meta}>{x.length} sec · {x.pages.map((p) => FILTERS[0][2][p]).join(", ")}</span>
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
  const say = lang === "hi" ? 1 : 2;
  const link = creator.link || "[your Palmara link]";
  const text = x.lines.map((l, i) => `${i + 1}. ${l[say]}\n   Show: ${l[0]}`).join("\n\n");
  const reply = `Here's your Palmara link: ${link}`;
  return (
    <article className={s.script}>
      <button type="button" className={s.plain} onClick={onBack}>← All scripts</button>
      <h1>{x.title}</h1>
      <p className={s.meta}>{x.length} sec · {x.styles.map((v) => FILTERS[1][2][v]).join(", ")}</p>
      {x.note && <p className={s.note}>{x.note}</p>}
      <Choice label="Language" value={lang} options={LANGS} onChange={setLang} />
      <div className={s.block}>
        <div className={s.blockHead}><h2>Script</h2><Copy text={text} /></div>
        <ol>{x.lines.map((l, i) => <li key={i}><p>{l[say]}</p><span>Show: {l[0]}</span></li>)}</ol>
      </div>
      <Box title="Caption" text={`${x.caption}\n\nPaid partnership with @thepalmara`} />
      <Box title="Auto-reply when someone comments LINK" text={reply} />
      <Box title="Tell us your pick" text={`We picked "${x.title}" (${x.length} sec, ${lang === "hi" ? "Hinglish" : "English"}).`} hint="Copy this and reply to our email, so we know what's coming." />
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
  const [state, setState] = useState("Copy");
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
    setState(ok ? "Copied" : "Select and copy");
    setTimeout(() => setState("Copy"), 1800);
  }
  return <button type="button" className={s.copy} onClick={copy}>{state}</button>;
}

function Steps({ creator }) {
  return (
    <section className={s.steps}>
      <h2>From script to payment</h2>
      <ol>
        <li>Pick a script and tell us which one.</li>
        <li>Make the reel in your style. Don&apos;t change the facts.</li>
        <li>Send us the draft. We review it within 24 hours.</li>
        <li>Set up the LINK auto-reply with your own link, and test it once.</li>
        <li>Post within 3 days of confirming the deal, with the &quot;Paid partnership&quot; label on.</li>
        <li>Send us the live link the same day.</li>
      </ol>
      <p className={s.small}>Only say &quot;I tried it&quot; if you really took a Palmara reading. Otherwise, show the <Link href="/sample-report">sample report</Link>.</p>
      <p className={s.links}>
        {creator.link && <a href={creator.link} target="_blank" rel="noopener noreferrer">Your Palmara link</a>}
        {creator.dashboard && <a href={creator.dashboard} target="_blank" rel="noopener noreferrer">Track your sales</a>}
        <Link href="/creators/terms">Terms</Link>
      </p>
    </section>
  );
}
