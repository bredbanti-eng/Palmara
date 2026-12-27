import ProductLanding from "../components/ProductLanding";

export const metadata = {
  title: "Ask One Astrology Question | Palmara",
  description: "Ask one question online and get a detailed 5-part answer from your Vedic birth chart in English or Hindi, with your options and next steps. No palm photo needed. ₹149.",
  alternates: { canonical: "/ask-a-question" },
  openGraph: { title: "Ask One Astrology Question | Palmara", description: "Ask one question online and get a detailed 5-part answer from your Vedic birth chart in English or Hindi, with your options and next steps. No palm photo needed. ₹149.", url: "https://palmara.in/ask-a-question" },
};

export default function Page() {
  return <ProductLanding slug="ask-a-question" />;
}
