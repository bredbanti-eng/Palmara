// Lucky Card: traditional associations of the Moon sign's ruling planet
// (Chandra Rashi lord). Deterministic, no AI, so the same person always
// gets the same card. Presented as tradition, never as a guarantee.
import { SIGN_KEYS } from "./vedicConstants";

const SIGN_LORD = {
  aries: "mars", taurus: "venus", gemini: "mercury", cancer: "moon", leo: "sun", virgo: "mercury",
  libra: "venus", scorpio: "mars", sagittarius: "jupiter", capricorn: "saturn", aquarius: "saturn", pisces: "jupiter",
};

const PLANET = {
  sun: { planet: { en: "Sun (Surya)", hi: "सूर्य" }, colour: { en: "Saffron & gold", hi: "केसरिया और सुनहरा" }, hex: "#E8A33D", number: 1, day: { en: "Sunday", hi: "रविवार" }, gem: { en: "Ruby (Manik)", hi: "माणिक" }, direction: { en: "East", hi: "पूर्व" } },
  moon: { planet: { en: "Moon (Chandra)", hi: "चंद्र" }, colour: { en: "White & silver", hi: "सफ़ेद और चाँदी" }, hex: "#E9E6DF", number: 2, day: { en: "Monday", hi: "सोमवार" }, gem: { en: "Pearl (Moti)", hi: "मोती" }, direction: { en: "North-west", hi: "उत्तर-पश्चिम" } },
  mars: { planet: { en: "Mars (Mangal)", hi: "मंगल" }, colour: { en: "Red", hi: "लाल" }, hex: "#C8323C", number: 9, day: { en: "Tuesday", hi: "मंगलवार" }, gem: { en: "Red Coral (Moonga)", hi: "मूंगा" }, direction: { en: "South", hi: "दक्षिण" } },
  mercury: { planet: { en: "Mercury (Budh)", hi: "बुध" }, colour: { en: "Green", hi: "हरा" }, hex: "#3E8E5A", number: 5, day: { en: "Wednesday", hi: "बुधवार" }, gem: { en: "Emerald (Panna)", hi: "पन्ना" }, direction: { en: "North", hi: "उत्तर" } },
  jupiter: { planet: { en: "Jupiter (Guru)", hi: "गुरु (बृहस्पति)" }, colour: { en: "Yellow", hi: "पीला" }, hex: "#E7C33B", number: 3, day: { en: "Thursday", hi: "गुरुवार" }, gem: { en: "Yellow Sapphire (Pukhraj)", hi: "पुखराज" }, direction: { en: "North-east", hi: "उत्तर-पूर्व" } },
  venus: { planet: { en: "Venus (Shukra)", hi: "शुक्र" }, colour: { en: "White & soft pink", hi: "सफ़ेद और हल्का गुलाबी" }, hex: "#F2C4CF", number: 6, day: { en: "Friday", hi: "शुक्रवार" }, gem: { en: "Diamond (Heera) or White Sapphire", hi: "हीरा या सफ़ेद पुखराज" }, direction: { en: "South-east", hi: "दक्षिण-पूर्व" } },
  saturn: { planet: { en: "Saturn (Shani)", hi: "शनि" }, colour: { en: "Dark blue & black", hi: "गहरा नीला और काला" }, hex: "#2E4C8C", number: 8, day: { en: "Saturday", hi: "शनिवार" }, gem: { en: "Blue Sapphire (Neelam)", hi: "नीलम" }, direction: { en: "West", hi: "पश्चिम" } },
};

export function getLuckyCard(chart) {
  if (!chart || chart.moonSignIndex == null) return null;
  const signKey = SIGN_KEYS[chart.moonSignIndex];
  const lord = SIGN_LORD[signKey];
  const p = PLANET[lord];
  return p ? { signKey, lord, ...p } : null;
}
