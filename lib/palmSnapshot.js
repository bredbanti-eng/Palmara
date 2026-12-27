// Single source of truth for the deterministic (seeded) palm "facts" used
// both to steer the Gemini prompt (app/api/generate-reading/route.js) and to
// render the always-free Palm Snapshot card (PalmSnapshotCard). Both must
// agree on which heart-line/fate-line variant a given seed produced, so both
// read from here instead of each re-deriving their own random pick.
export function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function getPalmFacts(seed) {
  const rand = seededRandom(seed);
  const heartLine = rand() > 0.5 ? "deep" : "faint";
  const fateLine = rand() > 0.4 ? "high" : "mid";
  return { heartLine, fateLine };
}

// Short, instructional phrasing fed into the Gemini prompt (not shown to
// users directly).
export const HAND_SHAPE_TRAITS = {
  earth: {
    en: "a grounded, practical hand shape — square palm, shorter fingers, often linked to being steady and hands-on.",
    hi: "एक स्थिर, व्यावहारिक हाथ की आकृति — चौकोर हथेली, छोटी उंगलियाँ, अक्सर स्थिरता और व्यावहारिकता से जुड़ी।",
  },
  air: {
    en: "a square palm with long fingers — traditionally linked to sharp thinking and curiosity.",
    hi: "चौकोर हथेली और लंबी उंगलियाँ — पारंपरिक रूप से तीव्र सोच और जिज्ञासा से जुड़ी।",
  },
  fire: {
    en: "a rectangular palm with shorter fingers — often associated with energy and initiative.",
    hi: "आयताकार हथेली और छोटी उंगलियाँ — अक्सर ऊर्जा और पहल करने की क्षमता से जुड़ी।",
  },
  water: {
    en: "a long, narrow palm with long fingers — traditionally tied to sensitivity and imagination.",
    hi: "लंबी, संकरी हथेली और लंबी उंगलियाँ — पारंपरिक रूप से संवेदनशीलता और कल्पनाशीलता से जुड़ी।",
  },
};

// Lines are NOT measured from the photo (only hand shape is). These tell
// the AI to describe what's typical for the hand type, never as observed.
const NOT_MEASURED = {
  en: "not measured from the photo; describe only what is traditionally typical for this hand type, phrased as \"hands like yours usually…\", never as something seen in their palm",
  hi: "फ़ोटो से नापी नहीं गई; सिर्फ़ यह बताएँ कि इस हाथ के प्रकार में परंपरागत रूप से आमतौर पर क्या होता है, \"आपके जैसे हाथों में आमतौर पर…\" के रूप में, कभी यह न कहें कि उनकी हथेली में ऐसा दिखा",
};
export const HEART_LINE_PROMPT_TEXT = { deep: NOT_MEASURED, faint: NOT_MEASURED };
export const FATE_LINE_PROMPT_TEXT = { high: NOT_MEASURED, mid: NOT_MEASURED };

// Fuller, reader-facing copy for the free Palm Snapshot card — shown to
// every visitor with no paywall, so it needs to read as a finished thought,
// not a prompt fragment.
const HAND_SHAPE_LABEL = {
  earth: { en: "Earth Hand", hi: "पृथ्वी हाथ" },
  air: { en: "Air Hand", hi: "वायु हाथ" },
  fire: { en: "Fire Hand", hi: "अग्नि हाथ" },
  water: { en: "Water Hand", hi: "जल हाथ" },
};

const HAND_SHAPE_SNAPSHOT_TEXT = {
  earth: {
    en: "A square palm with shorter fingers — traditionally the mark of someone grounded and hands-on, who trusts results over theory and stays steady when things get stressful.",
    hi: "छोटी उंगलियों वाली चौकोर हथेली — पुरानी मान्यता में यह उस इंसान की निशानी है जो व्यावहारिक और स्थिर होता है, बातों से ज़्यादा नतीजों पर भरोसा करता है, और तनाव में भी शांत बना रहता है।",
  },
  air: {
    en: "A square palm with long fingers — traditionally linked to a quick, analytical mind that picks up new ideas fast and is happiest when there's something new to figure out.",
    hi: "लंबी उंगलियों वाली चौकोर हथेली — पुरानी मान्यता में इसका मतलब है तेज़, सोचने-समझने वाला दिमाग, जो नई बातें जल्दी पकड़ लेता है और कुछ नया सुलझाने में सबसे ज़्यादा खुश रहता है।",
  },
  fire: {
    en: "A rectangular palm with shorter fingers — traditionally read as high energy and initiative, someone who leads with instinct and needs a real challenge to stay engaged.",
    hi: "छोटी उंगलियों वाली आयताकार हथेली — पुरानी मान्यता में इसका मतलब है भरपूर ऊर्जा और पहल करने की ताकत, जो अपने मन की सुनकर आगे बढ़ता है और सक्रिय रहने के लिए असली चुनौती चाहता है।",
  },
  water: {
    en: "A long, narrow palm with long fingers — traditionally tied to deep sensitivity and imagination, someone who reads a room instantly but feels things more intensely than they let on.",
    hi: "लंबी उंगलियों वाली लंबी, पतली हथेली — पुरानी मान्यता में गहरी संवेदनशीलता और कल्पनाशीलता की निशानी, जो किसी भी माहौल को तुरंत भांप लेता है लेकिन जितना ज़ाहिर करता है उससे कहीं ज़्यादा गहराई से महसूस करता है।",
  },
};

// The photo only tells us the hand SHAPE (palm vs finger proportions); the
// individual lines are not measured. So heart and fate line text describes
// what's traditionally typical for this hand type, never "your line is…".
const HEART_LINE_SNAPSHOT_TEXT = {
  earth: {
    en: "Hands like yours usually have a steady, well-defined heart line. Traditionally that's read as loyal, practical love: you show care through actions more than words.",
    hi: "आपके जैसे हाथों में हृदय रेखा आमतौर पर स्थिर और साफ़ होती है। पुरानी मान्यता में इसका मतलब है वफ़ादार, व्यावहारिक प्यार: आप शब्दों से ज़्यादा काम से परवाह दिखाते हैं।",
  },
  air: {
    en: "Hands like yours usually have a heart line that curves toward the fingers. Traditionally that's read as someone who needs good conversation and mental connection to fall for someone.",
    hi: "आपके जैसे हाथों में हृदय रेखा आमतौर पर उंगलियों की ओर मुड़ती है। पुरानी मान्यता में इसका मतलब है कि किसी से जुड़ने के लिए आपको अच्छी बातचीत और मन का मेल चाहिए।",
  },
  fire: {
    en: "Hands like yours usually have a strong, curving heart line. Traditionally that's read as warm, expressive love: when you care, people know it.",
    hi: "आपके जैसे हाथों में हृदय रेखा आमतौर पर मज़बूत और घुमावदार होती है। पुरानी मान्यता में इसका मतलब है गर्मजोशी भरा, खुलकर जताया गया प्यार: आप परवाह करते हैं तो सामने वाले को पता चलता है।",
  },
  water: {
    en: "Hands like yours usually have a long, finely drawn heart line. Traditionally that's read as deep feelings that you share only with people you truly trust.",
    hi: "आपके जैसे हाथों में हृदय रेखा आमतौर पर लंबी और बारीक होती है। पुरानी मान्यता में इसका मतलब है गहरी भावनाएँ, जिन्हें आप सिर्फ़ उन्हीं से बाँटते हैं जिन पर सच में भरोसा हो।",
  },
};

const FATE_LINE_SNAPSHOT_TEXT = {
  earth: {
    en: "Hands like yours usually show a fate line that builds slowly and steadily. Traditionally that's read as a path made by consistent effort rather than sudden luck.",
    hi: "आपके जैसे हाथों में भाग्य रेखा आमतौर पर धीरे-धीरे और स्थिर बनती है। पुरानी मान्यता में इसका मतलब है कि आपकी राह अचानक किस्मत से नहीं, लगातार मेहनत से बनती है।",
  },
  air: {
    en: "Hands like yours often show a fate line with a few breaks or changes. Traditionally that's read as a path that shifts direction as you learn, with more than one career chapter.",
    hi: "आपके जैसे हाथों में भाग्य रेखा अक्सर कुछ मोड़ या बदलाव दिखाती है। पुरानी मान्यता में इसका मतलब है कि सीखते-सीखते आपकी राह दिशा बदलती है, और करियर में एक से ज़्यादा अध्याय आते हैं।",
  },
  fire: {
    en: "Hands like yours often show a bold fate line that starts early. Traditionally that's read as a path that opens up through your own early, decisive moves.",
    hi: "आपके जैसे हाथों में भाग्य रेखा अक्सर गहरी होती है और जल्दी शुरू होती है। पुरानी मान्यता में इसका मतलब है कि आपकी राह आपके अपने शुरुआती, पक्के फ़ैसलों से खुलती है।",
  },
  water: {
    en: "Hands like yours often show a fate line that becomes clearer later. Traditionally that's read as a path that finds its real shape after a defining shift, often in the middle years.",
    hi: "आपके जैसे हाथों में भाग्य रेखा अक्सर बाद में साफ़ होती है। पुरानी मान्यता में इसका मतलब है कि आपकी असली राह किसी बड़े मोड़ के बाद, अक्सर बीच की उम्र में, साफ़ होती है।",
  },
};

// What the buyer told us after looking at their own palm (Step 2 picture
// questions). Phrased as their own observation, never as ours.
const HEART_LINE_TOLD_TEXT = {
  deep: {
    en: "You told us your heart line is deep and clear. Traditionally that's read as strong emotional conviction: once you commit to someone, it's rarely half-hearted.",
    hi: "आपने बताया कि आपकी हृदय रेखा गहरी और साफ़ है। पुरानी मान्यता में यह मज़बूत भावनात्मक पक्केपन की निशानी है: एक बार आप किसी से दिल से जुड़ जाते हैं, तो वह आधे मन से नहीं होता।",
  },
  faint: {
    en: "You told us your heart line is faint. Traditionally that's linked to a more private emotional nature: you feel deeply, but show it only to a few people.",
    hi: "आपने बताया कि आपकी हृदय रेखा हल्की है। पुरानी मान्यता में इसका मतलब है ज़्यादा निजी भावनात्मक स्वभाव: आप गहराई से महसूस करते हैं, लेकिन यह सिर्फ़ कुछ लोगों को दिखाते हैं।",
  },
};
const FATE_LINE_TOLD_TEXT = {
  high: {
    en: "You told us your fate line runs far up the palm. Traditionally that's read as a path that becomes clear through early, decisive action.",
    hi: "आपने बताया कि आपकी भाग्य रेखा हथेली में काफ़ी ऊपर तक जाती है। पुरानी मान्यता में इसका मतलब है कि आपकी राह शुरुआती, पक्के फ़ैसलों से साफ़ होती है।",
  },
  mid: {
    en: "You told us your fate line starts near the middle of the palm. Traditionally that's read as a path that takes its real shape after a defining shift, often in the middle years.",
    hi: "आपने बताया कि आपकी भाग्य रेखा हथेली के बीच से शुरू होती है। पुरानी मान्यता में इसका मतलब है कि आपकी असली राह किसी बड़े मोड़ के बाद, अक्सर बीच की उम्र में, साफ़ होती है।",
  },
  none: {
    en: "You told us you can't see a clear fate line. That's common, and traditionally it's read as a path you shape freely yourself, without one fixed track.",
    hi: "आपने बताया कि आपको साफ़ भाग्य रेखा नहीं दिखती। यह आम बात है, और पुरानी मान्यता में इसका मतलब है कि आप अपनी राह ख़ुद आज़ादी से बनाते हैं, किसी एक तय रास्ते के बिना।",
  },
};

const TOLD_PROMPT = {
  heart: {
    deep: { en: "deep and clearly marked (the person told us this after looking at their own palm)", hi: "गहरी और साफ़ (व्यक्ति ने अपनी हथेली देखकर ख़ुद बताया)" },
    faint: { en: "faint (the person told us this after looking at their own palm)", hi: "हल्की (व्यक्ति ने अपनी हथेली देखकर ख़ुद बताया)" },
  },
  fate: {
    high: { en: "runs far up the palm (the person told us this after looking at their own palm)", hi: "हथेली में काफ़ी ऊपर तक जाती है (व्यक्ति ने ख़ुद बताया)" },
    mid: { en: "starts near the middle of the palm (the person told us this after looking at their own palm)", hi: "हथेली के बीच से शुरू होती है (व्यक्ति ने ख़ुद बताया)" },
    none: { en: "not clearly visible, the person told us (common; read it as a self-made path, never as bad luck)", hi: "साफ़ नहीं दिखती, व्यक्ति ने बताया (यह आम है; इसे ख़ुद बनाई राह की तरह पढ़ें, कभी बुरी किस्मत नहीं)" },
  },
};

// Prompt text for one line: the buyer's own answer if they gave one,
// otherwise "not measured, describe what's typical for this hand type".
export function linePromptText(kind, answer, lang = "en") {
  return TOLD_PROMPT[kind]?.[answer]?.[lang] || NOT_MEASURED[lang];
}

export function buildPalmSnapshot(handShape, seed, lang = "en", lines = null) {
  const shape = HAND_SHAPE_SNAPSHOT_TEXT[handShape] ? handShape : "earth";
  return {
    handShape: { label: HAND_SHAPE_LABEL[shape][lang], text: HAND_SHAPE_SNAPSHOT_TEXT[shape][lang] },
    heartLine: { text: (HEART_LINE_TOLD_TEXT[lines?.heart] || HEART_LINE_SNAPSHOT_TEXT[shape])[lang] },
    fateLine: { text: (FATE_LINE_TOLD_TEXT[lines?.fate] || FATE_LINE_SNAPSHOT_TEXT[shape])[lang] },
  };
}
