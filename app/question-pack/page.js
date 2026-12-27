import ProductLanding from "../components/ProductLanding";

export const metadata = {
  title: "3-Question Astrology Pack | Palmara",
  description: "Ask 3 astrology questions whenever you like: each gets a detailed answer from your Vedic birth chart, in English or Hindi. No expiry, no palm photo needed. ₹299.",
  alternates: { canonical: "/question-pack" },
  openGraph: { title: "3-Question Astrology Pack | Palmara", description: "Ask 3 astrology questions whenever you like: each gets a detailed answer from your Vedic birth chart, in English or Hindi. No expiry, no palm photo needed. ₹299.", url: "https://palmara.in/question-pack" },
};

export default function Page() {
  return <ProductLanding slug="question-pack" />;
}
