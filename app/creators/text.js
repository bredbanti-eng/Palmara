const o = (en, hi) => ({ en, hi });

export const FILTERS = [
  ["page", o("Your page", "आपका पेज"), { couple: o("Couple", "कपल"), comedy: o("Comedy", "कॉमेडी"), shayari: o("Shayari", "शायरी"), astrology: o("Astrology", "ज्योतिष"), bhakti: o("Bhakti", "भक्ति"), students: o("Students", "स्टूडेंट्स") }],
  ["style", o("Reel style", "रील का स्टाइल"), { camera: o("On camera", "कैमरे पर"), voice: o("Voice-over", "वॉइस-ओवर"), text: o("Text only", "सिर्फ़ टेक्स्ट") }],
  ["length", o("Length", "लंबाई"), { 15: o("15 sec", "15 सेकंड"), 30: o("30 sec", "30 सेकंड"), 60: o("60 sec", "60 सेकंड") }],
];

export const TEXT = {
  en: {
    title: "Pick your reel script",
    lead: "Tell us about your page and we'll show the scripts that fit.",
    any: "Any",
    fit: (n) => (n === 1 ? "1 script fits" : `${n} scripts fit`),
    none: 'Nothing matches all three. Set one of them to "Any" to see more.',
    all: "All scripts", scriptLang: "Script language", script: "Script", show: "Show", caption: "Caption",
    auto: "Auto-reply when someone comments LINK",
    pick: "Tell us your pick", pickHint: "Copy this and reply to our email, so we know what's coming.",
    copy: "Copy", copied: "Copied", manual: "Select and copy",
    stepsTitle: "From script to payment",
    steps: [
      "Pick a script and tell us which one.",
      "Make the reel in your style. Don't change the facts.",
      "Send us the draft. We review it within 24 hours.",
      "Set up the LINK auto-reply with your own link, and test it once.",
      'Post within 3 days of confirming the deal, with the "Paid partnership" label on.',
      "Send us the live link the same day.",
    ],
    honest: 'Only say "I tried it" if you really took a Palmara reading. Otherwise, show this:',
    sample: "Sample report", yourLink: "Your Palmara link (we send it by email)",
  },
  hi: {
    title: "अपनी रील की स्क्रिप्ट चुनें",
    lead: "अपने पेज के बारे में बताएँ, हम सही स्क्रिप्ट दिखाएँगे।",
    any: "कोई भी",
    fit: (n) => `${n} स्क्रिप्ट मिलीं`.replace(/^1 स्क्रिप्ट मिलीं$/, "1 स्क्रिप्ट मिली"),
    none: 'तीनों से मेल खाती कोई स्क्रिप्ट नहीं है। और देखने के लिए किसी एक को "कोई भी" पर रखें।',
    all: "सभी स्क्रिप्ट", scriptLang: "स्क्रिप्ट की भाषा", script: "स्क्रिप्ट", show: "दिखाएँ", caption: "कैप्शन",
    auto: "LINK कमेंट करने वालों के लिए ऑटो-रिप्लाई",
    pick: "अपनी पसंद हमें बताएँ", pickHint: "इसे कॉपी करके हमारे ईमेल का जवाब दें, ताकि हमें पता रहे।",
    copy: "कॉपी करें", copied: "कॉपी हो गया", manual: "चुनकर कॉपी करें",
    stepsTitle: "स्क्रिप्ट से पेमेंट तक",
    steps: [
      "एक स्क्रिप्ट चुनें और हमें बताएँ।",
      "रील अपने अंदाज़ में बनाएँ। तथ्य न बदलें।",
      "हमें ड्राफ़्ट भेजें। हम 24 घंटे में देख लेंगे।",
      "अपने लिंक के साथ LINK ऑटो-रिप्लाई लगाएँ और एक बार जाँच लें।",
      'डील पक्की होने के 3 दिन के अंदर "Paid partnership" लेबल के साथ पोस्ट करें।',
      "उसी दिन हमें लाइव लिंक भेजें।",
    ],
    honest: '"मैंने इसे आज़माया है" तभी कहें जब आपने सच में Palmara रीडिंग ली हो। वरना यह दिखाएँ:',
    sample: "सैंपल रिपोर्ट", yourLink: "आपका Palmara लिंक (हम ईमेल से भेजते हैं)",
  },
};
