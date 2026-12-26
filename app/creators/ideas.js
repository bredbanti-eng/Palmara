const o = (en, hi) => ({ en, hi });

// Reel ideas, not scripts: creators write their own lines around the plot.
export const IDEAS = [
  {
    id: "non-believer", pages: ["comedy", "students"],
    title: o("The non-believer", "जो यह सब नहीं मानता"),
    problem: o("Everyone has a friend who laughs at this stuff but is secretly curious.", "हर ग्रुप में एक दोस्त होता है जो इन बातों पर हँसता है, पर मन ही मन जानना चाहता है।"),
    plot: [
      o("Your friend roasts you all day for getting a palm reading.", "आपने हाथ पढ़वाया, और दोस्त दिन भर आपका मज़ाक उड़ाता है।"),
      o("2 AM. His face is lit by his phone. He's photographing his own palm.", "रात के 2 बजे। फ़ोन की रोशनी में उसका चेहरा। वह अपनी ही हथेली की फ़ोटो ले रहा है।"),
    ],
    link: o("Next morning you open the comments. The first one is his: \"LINK\".", "अगली सुबह आप कमेंट खोलते हैं। पहला कमेंट उसी का है: \"LINK\"।"),
  },
  {
    id: "family-function", pages: ["comedy"],
    title: o("The family function", "घर का फ़ंक्शन"),
    problem: o("Every relative has a theory about your marriage.", "आपकी शादी पर हर रिश्तेदार की अपनी थ्योरी है।"),
    plot: [
      o("Four relatives grab your hand. Each one gives a different year.", "चार रिश्तेदार आपका हाथ पकड़ते हैं। हर कोई अलग साल बताता है।"),
      o("You show them your reading to end it.", "बात खत्म करने के लिए आप उन्हें अपनी रीडिंग दिखाते हैं।"),
      o("Now they're all queuing with their palms out.", "अब सब अपनी हथेली आगे करके लाइन में खड़े हैं।"),
    ],
    link: o("The strictest aunty pulls you aside: \"Link bhej, kisi ko batana mat.\"", "सबसे सख़्त आंटी आपको कोने में ले जाती हैं: \"लिंक भेज, किसी को बताना मत।\""),
  },
  {
    id: "im-fine", pages: ["couple"],
    title: o("\"I'm fine\"", "\"कुछ नहीं हुआ\""),
    problem: o("One of you never says what's wrong.", "आप दोनों में से एक कभी नहीं बताता कि बात क्या है।"),
    plot: [
      o("You read their report aloud. They deny every line.", "आप उनकी रिपोर्ट ज़ोर से पढ़ते हैं। वे हर लाइन को गलत बताते हैं।"),
      o("Then comes a line about taking time to open up. They're sulking with their back to you.", "फिर एक लाइन आती है कि इन्हें खुलने में समय लगता है। और वे मुँह फुलाए, पीठ करके बैठे हैं।"),
    ],
    link: o("They grab the phone: \"Link de, ab teri baari.\"", "वे फ़ोन छीन लेते हैं: \"लिंक दे, अब तेरी बारी।\""),
  },
  {
    id: "sunday-11pm", pages: ["comedy", "students"],
    title: o("Sunday, 11 PM", "रविवार, रात 11 बजे"),
    problem: o("The \"should I quit?\" feeling before Monday.", "सोमवार से पहले वाला ख़याल: \"नौकरी छोड़ दूँ क्या?\""),
    plot: [
      o("Sunday night: you type a resignation, then delete it.", "रविवार की रात: आप इस्तीफ़ा लिखते हैं, फिर मिटा देते हैं।"),
      o("Monday: you're reading the career part of your report at your desk.", "सोमवार: आप डेस्क पर अपनी रिपोर्ट का करियर वाला हिस्सा पढ़ रहे हैं।"),
      o("Your boss walks up. You panic. He looks at the screen for too long.", "बॉस आ जाते हैं। आप घबरा जाते हैं। वे स्क्रीन को कुछ ज़्यादा ही देर तक देखते हैं।"),
    ],
    link: o("A message from your boss: \"Link?\"", "बॉस का मैसेज आता है: \"लिंक?\""),
  },
  {
    id: "whats-next", pages: ["students", "comedy"],
    title: o("\"So what's next?\"", "\"तो आगे क्या सोचा है?\""),
    problem: o("Everyone asks about your plan, and you don't have one.", "सब आपका प्लान पूछते हैं, और आपके पास कोई प्लान नहीं है।"),
    plot: [
      o("Five people ask. Your answers get more ridiculous each time.", "पाँच लोग पूछते हैं। हर बार आपका जवाब और अजीब होता जाता है।"),
      o("You check your palm reading for help.", "मदद के लिए आप अपनी रीडिंग खोलते हैं।"),
      o("It says you'll find your way after trying a few paths. Even your palm says \"figure it out\".", "उसमें लिखा है कि कुछ रास्ते आज़माने के बाद दिशा मिलेगी। मतलब हथेली भी कह रही है, \"खुद देख ले।\""),
    ],
    link: o("Your equally lost friend: \"Link bhej.\"", "आपके जितना ही उलझा हुआ दोस्त: \"लिंक भेज।\""),
  },
  {
    id: "scary-comments", pages: ["astrology"],
    title: o("Scary comments", "डराने वाले कमेंट"),
    problem: o("Half-knowledge scares people, like \"broken line means divorce\".", "अधूरी जानकारी लोगों को डराती है, जैसे \"टूटी रेखा मतलब तलाक\"।"),
    plot: [
      o("Pick three real comments from your own page.", "अपने पेज से तीन असली कमेंट चुनें।"),
      o("Answer them one at a time, calmly. Start with the scariest.", "एक-एक करके आराम से जवाब दें। सबसे डरावने से शुरू करें।"),
      o("Say clearly where palmists don't agree.", "जहाँ हस्तरेखा जानने वाले एकमत नहीं हैं, वह साफ़ बताएँ।"),
    ],
    link: o("Pin a comment: \"Tell me which line worries you, or type LINK for a full reading.\"", "एक कमेंट पिन करें: \"कौन सी रेखा की चिंता है, बताओ। या पूरी रीडिंग के लिए LINK लिखो।\""),
  },
  {
    id: "ask-nani", pages: ["bhakti"],
    title: o("Ask your Nani", "नानी से पूछो"),
    problem: o("Nobody writes down what our elders know.", "हमारे बड़े जो जानते हैं, उसे कोई लिखकर नहीं रखता।"),
    plot: [
      o("No acting here. Ask her to read your palm.", "इसमें एक्टिंग नहीं। नानी से कहें कि आपका हाथ देखें।"),
      o("Then read her your own Palmara report.", "फिर उन्हें अपनी Palmara रिपोर्ट पढ़कर सुनाएँ।"),
      o("Keep her real reaction, even if she disagrees.", "उनका असली रिएक्शन रखें, चाहे वे सहमत न हों।"),
    ],
    link: o("Ask her if she wants hers read too. Then tell viewers to comment LINK and try it with their own elders.", "उनसे पूछें कि क्या वे भी अपना हाथ पढ़वाएँगी। फिर देखने वालों से कहें कि LINK कमेंट करें और अपने घर के बड़ों के साथ करके देखें।"),
  },
];
