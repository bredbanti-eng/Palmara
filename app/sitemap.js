import { POSTS } from "@/lib/blogPosts";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://palmara.in";

export default function sitemap() {
  const pages = ["", "/get-reading", "/blog", "/about", "/contact", "/terms", "/privacy", "/refund"].map((p) => ({
    url: `${SITE}${p}`,
    changeFrequency: p === "" || p === "/blog" ? "weekly" : "monthly",
    priority: p === "" ? 1 : p === "/get-reading" ? 0.9 : 0.6,
  }));
  const posts = POSTS.map((p) => ({ url: `${SITE}/blog/${p.slug}`, lastModified: p.date, changeFrequency: "monthly", priority: 0.7 }));
  return [...pages, ...posts];
}
