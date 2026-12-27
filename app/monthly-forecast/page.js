import ProductLanding from "../components/ProductLanding";

export const metadata = {
  title: "Monthly Forecast for 12 Months | Palmara",
  description: "A personal monthly horoscope from your own Vedic birth chart and that month's real planet positions, emailed on the 1st for 12 months. One payment of ₹399, no auto-debit.",
  alternates: { canonical: "/monthly-forecast" },
  openGraph: { title: "Monthly Forecast for 12 Months | Palmara", description: "A personal monthly horoscope from your own Vedic birth chart and that month's real planet positions, emailed on the 1st for 12 months. One payment of ₹399, no auto-debit.", url: "https://palmara.in/monthly-forecast" },
};

export default function Page() {
  return <ProductLanding slug="monthly-forecast" />;
}
