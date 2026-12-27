import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import { BlogIndexContent } from "../components/BlogParts";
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
  const cards = livePosts().map(({ slug, pair, title, description, readMins, lang }) => ({ slug, pair, title, description, readMins, lang: lang || "en" }));
  return (
    <div className="theme-dark blog">
      <SiteHeader />
      <main className="wrap blog-wrap">
        <BlogIndexContent posts={cards} />
      </main>
      <SiteFooter />
    </div>
  );
}
