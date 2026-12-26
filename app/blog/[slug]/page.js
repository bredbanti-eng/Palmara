import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";
import { ALL_POSTS, livePosts, getPost } from "@/lib/blogPosts";

// Checks every 30 minutes whether a new day's post should appear.
export const revalidate = 1800;

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://palmara.in";

// Body blocks are documented at the top of lib/blogPosts.js.
function Block({ block: [type, content] }) {
  if (type === "h2") return <h2>{content}</h2>;
  if (type === "ul") return <ul>{content.map((li) => <li key={li}>{li}</li>)}</ul>;
  if (type === "img") {
    return (
      <figure className="blog-figure">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={content.src} alt={content.alt} width={content.width} height={content.height} />
        <figcaption>{content.caption}</figcaption>
      </figure>
    );
  }
  if (type === "links") {
    return <ul>{content.map(([text, href]) => <li key={href}><Link href={href} className="blog-link">{text}</Link></li>)}</ul>;
  }
  if (type === "faq") {
    return content.map(([q, a]) => (
      <div key={q} className="blog-faq">
        <h3>{q}</h3>
        <p>{a}</p>
      </div>
    ));
  }
  return <p>{content}</p>;
}

export function generateStaticParams() {
  return ALL_POSTS.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }) {
  const post = getPost(params.slug);
  if (!post) return {};
  const url = `${SITE}/blog/${post.slug}`;
  return {
    title: `${post.title} | Palmara`,
    description: post.description,
    alternates: { canonical: url },
    openGraph: { title: post.title, description: post.description, url, type: "article", publishedTime: post.date, ...(post.image && { images: [`${SITE}${post.image}`] }) },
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
  const others = livePosts().filter((p) => p.slug !== post.slug).slice(0, 3);
  return (
    <div className="theme-dark blog">
      <SiteHeader />
      <main className="wrap blog-wrap">
        <article className="blog-article" lang={post.lang || "en"}>
          <Link href="/blog" className="blog-back">← All articles</Link>
          <h1 className="blog-h1">{post.title}</h1>
          <p className="blog-meta">{new Date(post.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })} · {post.readMins} min read</p>
          {post.body.map((block, i) => <Block key={i} block={block} />)}
          <div className="blog-cta">
            <h2>Get your own palm and Kundli reading</h2>
            <p>Upload one photo of your palm and your birth details. Report in Hindi or English.</p>
            <Link href={`/get-reading?ref=blog-${post.slug}`} className="lx-btn">Get My Reading</Link>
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
