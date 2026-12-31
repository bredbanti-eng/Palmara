// The one list of readings used by the top "Readings" menu and the row on the
// homepage's first screen. Prices come from the same place as checkout.
import { PRODUCTS } from "./products";

export const READINGS = [
  { id: "palm", href: "/palm-reading", price: 99, en: "Palm + Vedic chart", hi: "हथेली + कुंडली" },
  { id: "forecast", href: "/2027-forecast", price: PRODUCTS.forecast_2027.price, en: "2027 forecast", hi: "2027 भविष्यफल" },
  { id: "match", href: "/kundli-milan", price: PRODUCTS.milan.price, en: "Kundli Milan", hi: "कुंडली मिलान" },
  { id: "bundle", href: "/love-money-career", price: PRODUCTS.trio.price, en: "Love · Money · Career", hi: "प्रेम · धन · करियर" },
  { id: "question", href: "/ask-a-question", price: PRODUCTS.question.price, en: "Ask one question", hi: "एक सवाल पूछें" },
  { id: "pack", href: "/question-pack", price: PRODUCTS.qpack3.price, en: "3-question pack", hi: "3 सवालों का पैक" },
  { id: "monthly", href: "/monthly-forecast", price: PRODUCTS.monthly_year.price, en: "Monthly forecast, 12 months", hi: "मासिक भविष्यफल, 12 महीने" },
];
