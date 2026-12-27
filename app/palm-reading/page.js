import ProductLanding from "../components/ProductLanding";

export const metadata = {
  title: "Palm + Vedic Chart Reading | Palmara",
  description: "A long, personal palm + Vedic birth chart reading in English or Hindi: Kundli, nine planets, life periods, love, career, money and your next five years. ₹99.",
  alternates: { canonical: "/palm-reading" },
  openGraph: { title: "Palm + Vedic Chart Reading | Palmara", description: "A long, personal palm + Vedic birth chart reading in English or Hindi: Kundli, nine planets, life periods, love, career, money and your next five years. ₹99.", url: "https://palmara.in/palm-reading" },
};

export default function Page() {
  return <ProductLanding slug="palm-reading" />;
}
