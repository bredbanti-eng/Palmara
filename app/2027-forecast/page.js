import ProductLanding from "../components/ProductLanding";

export const metadata = {
  title: "2027 Yearly Forecast | Palmara",
  description: "Your 2027 forecast month by month in English or Hindi: work, money, love and mind for each month, what it's best for and what to watch. No palm photo needed. ₹99.",
  alternates: { canonical: "/2027-forecast" },
  openGraph: { title: "2027 Yearly Forecast | Palmara", description: "Your 2027 forecast month by month in English or Hindi: work, money, love and mind for each month, what it's best for and what to watch. No palm photo needed. ₹99.", url: "https://palmara.in/2027-forecast" },
};

export default function Page() {
  return <ProductLanding slug="2027-forecast" />;
}
