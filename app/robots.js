const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://palmara.in";

export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/report/", "/account"] },
    sitemap: `${SITE}/sitemap.xml`,
  };
}
