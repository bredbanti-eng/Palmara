"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLang } from "./LangProvider";

const TEXT = {
  en: { h1: "Palmistry & Kundli guides", lead: "Simple, honest explainers on Hast Rekha and Vedic astrology.", mins: (n) => `${n} min read`, read: "Read article →" },
  hi: { h1: "हस्तरेखा और कुंडली गाइड", lead: "हस्तरेखा और वैदिक ज्योतिष, आसान और ईमानदार भाषा में।", mins: (n) => `${n} मिनट में पढ़ें`, read: "पूरा पढ़ें →" },
};

// The blog list in the chosen language. `posts` holds only what the cards need.
export function BlogIndexContent({ posts }) {
  const { lang } = useLang();
  const t = TEXT[lang] || TEXT.en;
  return (
    <div lang={lang}>
      <p className="lx-kicker">PALMARA JOURNAL</p>
      <h1 className="blog-h1">{t.h1}</h1>
      <p className="blog-lead">{t.lead}</p>
      <div className="blog-list">
        {posts.filter((p) => p.lang === lang || !p.pair).map((p) => (
          <Link key={p.slug} href={`/blog/${p.slug}`} className="blog-card">
            <span className="blog-meta">{t.mins(p.readMins)}</span>
            <h2>{p.title}</h2>
            <p>{p.description}</p>
            <span className="blog-more">{t.read}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

// On an article: the site first takes the article's language. After that, using the
// language switch opens the same article in the other language.
export function BlogLangSync({ lang: postLang, pair }) {
  const { lang, setLang } = useLang();
  const router = useRouter();
  const synced = useRef(false);
  useEffect(() => {
    if (!synced.current) {
      if (lang === postLang) synced.current = true;
      else setLang(postLang);
      return;
    }
    if (lang !== postLang && pair) router.push(`/blog/${pair}`);
  }, [lang, postLang, pair, router, setLang]);
  return null;
}
