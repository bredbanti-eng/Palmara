import { livePosts } from "@/lib/blogPosts";

// Checks every 30 minutes whether a new day's post should appear.
export const revalidate = 1800;

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://palmara.in";

export default function sitemap() {
  const pages = ["", "/get-reading", "/blog", "/about", "/contact", "/my-readings", "/palm-reading", "/kundli-milan", "/2027-forecast", "/love-money-career", "/ask-a-question", "/monthly-forecast", "/question-pack", "/buy/monthly_year", "/buy/qpack3", "/terms", "/privacy", "/refund"].map((p) => ({
    url: `${SITE}${p}`,
    changeFrequency: p === "" || p === "/blog" ? "weekly" : "monthly",
    priority: p === "" ? 1 : p === "/get-reading" ? 0.9 : 0.6,
  }));
  const posts = livePosts().map((p) => ({ url: `${SITE}/blog/${p.slug}`, lastModified: p.date, changeFrequency: "monthly", priority: 0.7 }));
  return [...pages, ...posts];
}
