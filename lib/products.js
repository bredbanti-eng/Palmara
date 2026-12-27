// Single source of truth for everything Palmara sells. Prices are read by
// the server when it creates a Razorpay order, so the amount charged never
// comes from the browser.
//
// kind:
//   "base"    the palm + chart reading itself
//   "addon"   tick-box extras offered at checkout, bought with the reading
//   "bundle"  replaces the reading + add-ons with one discounted pack
//   "upsell"  offered after the reading is paid, bought on its own
export const PRODUCTS = {
  reading: { kind: "base", price: 99, title: { en: "Palm + Vedic chart reading", hi: "हथेली + वैदिक कुंडली रीडिंग" } },

  mantra: { kind: "addon", price: 29, title: { en: "Mantra Companion", hi: "मंत्र साथी" } },
  lucky: { kind: "addon", price: 29, title: { en: "Lucky Card", hi: "लकी कार्ड" } },
  kundli_print: { kind: "addon", price: 49, title: { en: "Printable Kundli", hi: "प्रिंट करने लायक कुंडली" } },
  audio: { kind: "addon", price: 49, title: { en: "Audio reading", hi: "ऑडियो रीडिंग" } },
  // A credit: someone else (partner, parent, friend) gets their own full
  // reading via /get-reading?credit=<purchaseId>. Can be bought again.
  second_person: { kind: "addon", price: 69, repeatable: true, title: { en: "Reading for someone else", hi: "किसी और के लिए रीडिंग" } },

  complete_pack: {
    kind: "bundle",
    price: 249,
    includes: ["reading", "mantra", "lucky", "kundli_print", "audio", "love", "money", "career"],
    title: { en: "Complete Pack", hi: "कम्प्लीट पैक" },
  },

  love: { kind: "upsell", price: 99, ai: true, title: { en: "Love & Marriage deep-dive", hi: "प्रेम और विवाह गहरी रीडिंग" } },
  money: { kind: "upsell", price: 99, ai: true, title: { en: "Money & Wealth deep-dive", hi: "धन और संपत्ति गहरी रीडिंग" } },
  career: { kind: "upsell", price: 99, ai: true, title: { en: "Career & Purpose deep-dive", hi: "करियर और उद्देश्य गहरी रीडिंग" } },
  trio: { kind: "upsell", price: 199, includes: ["love", "money", "career"], title: { en: "Love + Money + Career", hi: "प्रेम + धन + करियर" } },
  forecast_2027: { kind: "upsell", price: 99, ai: true, title: { en: "2027 month-by-month forecast", hi: "2027 महीने-दर-महीने भविष्यफल" } },
  milan: { kind: "upsell", price: 149, ai: true, needs: "partner", repeatable: true, title: { en: "Kundli Milan (compatibility)", hi: "कुंडली मिलान (अनुकूलता)" } },
  question: { kind: "upsell", price: 149, ai: true, needs: "question", repeatable: true, title: { en: "Ask one question", hi: "एक सवाल पूछें" } },
  // Question wallet: 3 credits, each turns into a free "question" purchase
  // (amount 0) when used via /api/products/ask. Can be bought again.
  qpack3: { kind: "upsell", price: 299, credits: 3, repeatable: true, title: { en: "3-question pack", hi: "3 सवालों का पैक" } },
  // Monthly forecast for 12 months, paid once. Emailed on the 1st by the
  // /api/cron/monthly job and readable on the report page.
  monthly_year: { kind: "upsell", price: 399, title: { en: "Monthly forecast · 12 months", hi: "मासिक भविष्यफल · 12 महीने" } },
};

// Sold on their own from the homepage with only birth details (no palm).
export const STANDALONE = ["milan", "forecast_2027", "trio", "love", "money", "career", "question", "qpack3", "monthly_year"];

// Tick-box add-on offered on each /buy page, at a small discount versus
// buying it later. Charged server-side from this table only.
export const BUMPS = {
  milan: { item: "love", price: 79 },
  forecast_2027: { item: "trio", price: 149 },
  trio: { item: "forecast_2027", price: 79 },
  love: { item: "forecast_2027", price: 79 },
  money: { item: "forecast_2027", price: 79 },
  career: { item: "forecast_2027", price: 79 },
  question: { item: "forecast_2027", price: 79 },
  qpack3: { item: "monthly_year", price: 299 },
  monthly_year: { item: "qpack3", price: 199 },
};

// What a set of purchased item ids actually unlocks (bundles expand).
export function expandItems(items) {
  const out = new Set();
  for (const id of items || []) {
    const p = PRODUCTS[id];
    if (!p) continue;
    if (p.includes) p.includes.forEach((x) => out.add(x));
    else out.add(id);
  }
  return [...out];
}

// Validates an order and returns { ok, amount, items } or { ok:false, error }.
// context "checkout": must contain the reading (or the bundle), plus addons.
// context "upsell":   only upsell items, and the reading must already be paid.
export function priceOrder(items, context) {
  const unique = [...new Set(items || [])];
  if (!unique.length) return { ok: false, error: "No items" };
  for (const id of unique) if (!PRODUCTS[id]) return { ok: false, error: `Unknown item ${id}` };

  if (context === "checkout") {
    const hasBundle = unique.includes("complete_pack");
    if (hasBundle && unique.length > 1) return { ok: false, error: "Bundle is sold on its own" };
    if (!hasBundle) {
      if (!unique.includes("reading")) return { ok: false, error: "Reading missing" };
      if (unique.some((id) => !["base", "addon"].includes(PRODUCTS[id].kind))) return { ok: false, error: "Not a checkout item" };
    }
  } else if (context === "standalone") {
    const [main, extra] = unique;
    if (!STANDALONE.includes(main) || unique.length > 2) return { ok: false, error: "Not sold on its own" };
    if (extra) {
      if (BUMPS[main]?.item !== extra) return { ok: false, error: "Bad add-on" };
      return { ok: true, amount: PRODUCTS[main].price + BUMPS[main].price, items: unique };
    }
  } else if (context === "upsell") {
    // Checkout add-ons can also be bought later, one at a time.
    if (unique.length !== 1 || !["upsell", "addon"].includes(PRODUCTS[unique[0]].kind)) return { ok: false, error: "Buy one extra at a time" };
  } else {
    return { ok: false, error: "Bad context" };
  }

  const amount = unique.reduce((sum, id) => sum + PRODUCTS[id].price, 0);
  return { ok: true, amount, items: unique };
}
