import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";
import { POSTS, getPost } from "@/lib/blogPosts";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://palmara.in";

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }) {
  const post = getPost(params.slug);
  if (!post) return {};
  const url = `${SITE}/blog/${post.slug}`;
  return {
    title: `${post.title} | Palmara`,
    description: post.description,
    alternates: { canonical: url },
    openGraph: { title: post.title, description: post.description, url, type: "article", publishedTime: post.date },
  };
}

export default function BlogPost({ params }) {
  const post = getPost(params.slug);
  if (!post) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    author: { "@type": "Organization", name: "Palmara" },
    publisher: { "@type": "Organization", name: "Palmara" },
    mainEntityOfPage: `${SITE}/blog/${post.slug}`,
  };
  const others = POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);
  return (
    <div className="theme-dark blog">
      <SiteHeader />
      <main className="wrap blog-wrap">
        <article className="blog-article">
          <Link href="/blog" className="blog-back">← All articles</Link>
          <h1 className="blog-h1">{post.title}</h1>
          <p className="blog-meta">{new Date(post.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })} · {post.readMins} min read</p>
          {post.body.map(([type, content], i) =>
            type === "h2" ? <h2 key={i}>{content}</h2> : type === "ul" ? (
              <ul key={i}>{content.map((li) => <li key={li}>{li}</li>)}</ul>
            ) : <p key={i}>{content}</p>
          )}
          <div className="blog-cta">
            <h2>Get your own palm and Kundli reading</h2>
            <p>Upload one photo of your palm and your birth details. Report in Hindi or English.</p>
            <Link href="/get-reading" className="lx-btn">Get My Reading</Link>
          </div>
        </article>
        <aside className="blog-related">
          <h2>More to read</h2>
          <div className="blog-list">
            {others.map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className="blog-card">
                <h3>{p.title}</h3>
                <span className="blog-more">Read →</span>
              </Link>
            ))}
          </div>
        </aside>
      </main>
      <SiteFooter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
