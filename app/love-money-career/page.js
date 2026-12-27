import ProductLanding from "../components/ProductLanding";

export const metadata = {
  title: "Love, Money & Career Reading | Palmara",
  description: "Love & marriage, money & wealth, and career & purpose deep-dives from your Vedic birth chart, in English or Hindi. 7 sections each with practical tips. ₹199 for all three or ₹99 each.",
  alternates: { canonical: "/love-money-career" },
  openGraph: { title: "Love, Money & Career Reading | Palmara", description: "Love & marriage, money & wealth, and career & purpose deep-dives from your Vedic birth chart, in English or Hindi. 7 sections each with practical tips. ₹199 for all three or ₹99 each.", url: "https://palmara.in/love-money-career" },
};

export default function Page() {
  return <ProductLanding slug="love-money-career" />;
}
