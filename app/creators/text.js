const o = (en, hi) => ({ en, hi });

export const TOPICS = {
  love: o("Love", "प्यार"), shaadi: o("Shaadi", "शादी"), career: o("Career", "करियर"), money: o("Money", "पैसा"), business: o("Business", "बिज़नेस"), padhai: o("Padhai", "पढ़ाई"), health: o("Health", "सेहत"),
  family: o("Family & friends", "परिवार और दोस्त"), abroad: o("Going abroad", "विदेश"), luck: o("Bad luck & nazar", "बुरा वक़्त और नज़र"), astrology: o("Astrology", "ज्योतिष"), bhakti: o("Bhakti", "भक्ति"),
};

// Shown on every idea of that topic.
export const NOTES = {
  health: o("Keep this about habits and moods. Never say a palm can show or cure an illness. For anything medical, people should see a doctor.", "इसे आदतों और मूड तक ही रखें। कभी न कहें कि हथेली से बीमारी का पता चलता है या इलाज होता है। सेहत की किसी भी परेशानी के लिए डॉक्टर के पास जाएँ।"),
  shaadi: o("Never promise a wedding date or a perfect match.", "शादी की तारीख़ या पक्की जोड़ी का वादा कभी न करें।"),
  money: o("Never promise money or suggest where to invest.", "पैसा मिलने का वादा न करें, और न बताएँ कि कहाँ निवेश करना है।"),
  abroad: o("Never promise a visa or a job abroad.", "वीज़ा या विदेश में नौकरी का वादा कभी न करें।"),
  luck: o("Never scare people, sell remedies or promise to remove bad luck. Keep any baba clearly made up, not based on a real person.", "लोगों को न डराएँ, उपाय न बेचें और बुरा वक़्त हटाने का वादा न करें। बाबा का किरदार पूरी तरह बनावटी रखें, किसी असली इंसान जैसा नहीं।"),
};

export const TEXT = {
  en: {
    title: "Pick your reel idea",
    lead: "We give you the problem and the plot. You write it your way.",
    topic: "Topic", any: "All",
    fit: (n) => (n === 1 ? "1 idea" : `${n} ideas`),
    all: "All ideas", problem: "The problem", plot: "The plot", linkIn: "How LINK comes in",
    feelTitle: "How your reel should feel",
    feel: [
      "Start in the middle of the scene. No intro.",
      "Show Palmara only when the story needs it.",
      "Shoot on your phone, in a real room, the way you normally talk.",
      "Change the people, place and jokes to suit your page. Keep the problem and the LINK moment.",
      "Report lines must come from your own reading or our sample report.",
    ],
    auto: "Auto-reply when someone comments LINK",
    pick: "Tell us your pick", pickHint: "Copy this and reply to our email, so we know what's coming.",
    copy: "Copy", copied: "Copied", manual: "Select and copy",
    stepsTitle: "From idea to payment",
    steps: [
      "Pick an idea and tell us which one.",
      "Write and shoot it in your own style.",
      "Send us the draft. We review it within 24 hours.",
      "Set up the LINK auto-reply with your own link, and test it once.",
      'Post within 3 days of confirming the deal, with the "Paid partnership" label on.',
      "Send us the live link the same day.",
    ],
    honest: 'Only say "I tried it" if you really took a Palmara reading. Otherwise, show this:',
    sample: "Sample report", yourLink: "Your Palmara link (we send it by email)",
  },
  hi: {
    title: "अपनी रील का आइडिया चुनें",
    lead: "समस्या और कहानी हम देते हैं। उसे अपने अंदाज़ में आप लिखें।",
    topic: "विषय", any: "सभी",
    fit: (n) => (n === 1 ? "1 आइडिया" : `${n} आइडिया`),
    all: "सभी आइडिया", problem: "समस्या", plot: "कहानी", linkIn: "LINK कैसे आएगा",
    feelTitle: "आपकी रील कैसी लगनी चाहिए",
    feel: [
      "सीधे सीन के बीच से शुरू करें। कोई इंट्रो नहीं।",
      "Palmara तभी दिखाएँ जब कहानी को ज़रूरत हो।",
      "फ़ोन से, असली कमरे में शूट करें, जैसे आप रोज़ बात करते हैं।",
      "लोग, जगह और मज़ाक अपने पेज के हिसाब से बदलें। समस्या और LINK वाला पल वही रखें।",
      "रिपोर्ट की लाइनें आपकी अपनी रीडिंग या हमारी सैंपल रिपोर्ट से ही हों।",
    ],
    auto: "LINK कमेंट करने वालों के लिए ऑटो-रिप्लाई",
    pick: "अपनी पसंद हमें बताएँ", pickHint: "इसे कॉपी करके हमारे ईमेल का जवाब दें, ताकि हमें पता रहे।",
    copy: "कॉपी करें", copied: "कॉपी हो गया", manual: "चुनकर कॉपी करें",
    stepsTitle: "आइडिया से पेमेंट तक",
    steps: [
      "एक आइडिया चुनें और हमें बताएँ।",
      "इसे अपने अंदाज़ में लिखें और शूट करें।",
      "हमें ड्राफ़्ट भेजें। हम 24 घंटे में देख लेंगे।",
      "अपने लिंक के साथ LINK ऑटो-रिप्लाई लगाएँ और एक बार जाँच लें।",
      'डील पक्की होने के 3 दिन के अंदर "Paid partnership" लेबल के साथ पोस्ट करें।',
      "उसी दिन हमें लाइव लिंक भेजें।",
    ],
    honest: '"मैंने इसे आज़माया है" तभी कहें जब आपने सच में Palmara रीडिंग ली हो। वरना यह दिखाएँ:',
    sample: "सैंपल रिपोर्ट", yourLink: "आपका Palmara लिंक (हम ईमेल से भेजते हैं)",
  },
};
