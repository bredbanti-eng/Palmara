import Link from "next/link";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import { livePosts } from "@/lib/blogPosts";

// Checks every 30 minutes whether a new day's post should appear.
export const revalidate = 1800;

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://palmara.in";

export const metadata = {
  title: "Palmistry & Kundli Blog | Palmara",
  description: "Guides to Indian palmistry (Hast Rekha) and Vedic astrology: palm lines, hand types, heart line meaning and how a Kundli works.",
  alternates: { canonical: `${SITE}/blog` },
  openGraph: { title: "Palmistry & Kundli Blog | Palmara", description: "Guides to Indian palmistry and Vedic astrology.", url: `${SITE}/blog`, type: "website" },
};

export default function BlogIndex() {
  return (
    <div className="theme-dark blog">
      <SiteHeader />
      <main className="wrap blog-wrap">
        <p className="lx-kicker">PALMARA JOURNAL</p>
        <h1 className="blog-h1">Palmistry &amp; Kundli guides</h1>
        <p className="blog-lead">Simple, honest explainers on Hast Rekha and Vedic astrology.</p>
        <div className="blog-list">
          {livePosts().map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}`} className="blog-card">
              <span className="blog-meta">{p.readMins} min read</span>
              <h2>{p.title}</h2>
              <p>{p.description}</p>
              <span className="blog-more">Read article →</span>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
