"use client";

import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";
import CreatorMotion from "../../components/CreatorMotion";
import { useLang } from "../../components/LangProvider";

const EN = [
  ["Who can join", "You must be 18 or older, and own or manage the page you post from."],
  ["Commission", "You earn on every Palmara product bought through your link. On your first 10 valid orders, you keep the first ₹99 of each order plus 20% of the rest. After that, you earn 20% of every order. We calculate this on the amount the customer pays, after discounts."],
  ["Valid order", "Any paid order made through your link, for any product. Refunded, cancelled and fake orders, and orders you place yourself, don't count."],
  ["Tracking", "We give you a unique Palmara link and a page where you can see your sales."],
  ["Payment", "We pay every week by UPI for the previous week's valid orders. If an order is refunded later, we adjust it in your next payment."],
  ["Reel idea", "Pick an idea from our library and write it in your own style. Please don't make up facts about Palmara."],
  ["Two approvals", "First, send us your written idea and shoot only after we approve it. Then send us the ready-to-post video with its caption and cover, and post only after we approve it. We reply within 24 hours each time."],
  ["Deadline", "Post within 3 days of confirming the deal. The time we take to review isn't counted."],
  ["After posting", "Send us the live link the same day."],
  ["Auto-reply", "Set up an automatic reply so that anyone who comments LINK gets your own Palmara link. Keep it on while the reel is live."],
  ["Keeping the reel", "Don't delete, archive or hide the reel for 90 days. If you do, your first 10 orders are paid at 20%, and we adjust the difference."],
  ["Disclosure", "Turn on Instagram's \"Paid partnership\" label."],
  ["Honest content", "Only say you tried Palmara if you really took a reading. Otherwise, show the sample report. Never use fake reviews or reactions."],
  ["Not allowed", "Don't promise results or guaranteed predictions, say a palm can show or cure an illness, use fear about death, illness or divorce, spam people, or buy through your own link."],
  ["Content use", "We may repost your reel on Palmara's pages with credit to you. We will ask before using it in paid ads."],
  ["Follower privacy", "Never ask followers for palm photos, birth details or payment details. Send them to palmara.in instead."],
  ["Ending the deal", "Either of us can end this with 7 days' notice. You will still be paid for valid orders made until then."],
  ["If terms are broken", "We may pause your link and hold payment for the affected orders while we check. We will tell you why."],
];
const HI = [
  ["कौन जुड़ सकता है", "आपकी उम्र 18 साल या उससे ज़्यादा हो, और जिस पेज से आप पोस्ट करते हैं वह आपका हो या आप उसे संभालते हों।"],
  ["कमीशन", "आपके लिंक से खरीदे गए Palmara के हर प्रोडक्ट पर आपको कमीशन मिलता है। पहले 10 मान्य ऑर्डर में, हर ऑर्डर के पहले ₹99 पूरे आपके हैं, और उससे ऊपर की रकम का 20% भी। उसके बाद हर ऑर्डर की पूरी रकम का 20%। हिसाब उस रकम पर होता है जो ग्राहक छूट के बाद चुकाता है।"],
  ["मान्य ऑर्डर", "आपके लिंक से आया कोई भी पेड ऑर्डर, प्रोडक्ट चाहे जो हो। रिफ़ंड, कैंसल या फ़र्ज़ी ऑर्डर, और आपके खुद के ऑर्डर नहीं गिने जाते।"],
  ["ट्रैकिंग", "हम आपको एक अलग Palmara लिंक और एक पेज देते हैं, जहाँ आप अपनी बिक्री देख सकते हैं।"],
  ["पेमेंट", "हम हर हफ़्ते पिछले हफ़्ते के मान्य ऑर्डर का पेमेंट UPI से करते हैं। बाद में किसी ऑर्डर का रिफ़ंड हुआ, तो उसे अगले पेमेंट में एडजस्ट करेंगे।"],
  ["रील का आइडिया", "हमारी लाइब्रेरी से एक आइडिया चुनें और उसे अपने अंदाज़ में लिखें। कृपया Palmara के बारे में कोई बात अपनी तरफ़ से न गढ़ें।"],
  ["दो मंज़ूरियाँ", "पहले अपना लिखा हुआ आइडिया भेजें और मंज़ूरी के बाद ही शूट करें। फिर पोस्ट के लिए तैयार वीडियो, कैप्शन और कवर भेजें, और मंज़ूरी के बाद ही पोस्ट करें। हम हर बार 24 घंटे के अंदर जवाब देते हैं।"],
  ["समय सीमा", "डील पक्की होने के 3 दिन के अंदर पोस्ट करें। हमारे रिव्यू का समय इसमें नहीं गिना जाता।"],
  ["पोस्ट करने के बाद", "उसी दिन हमें लाइव लिंक भेजें।"],
  ["ऑटो-रिप्लाई", "ऐसा ऑटोमैटिक रिप्लाई लगाएँ कि LINK कमेंट करने वाले हर व्यक्ति को आपका अपना Palmara लिंक मिले। जब तक रील लाइव है, इसे चालू रखें।"],
  ["रील बनाए रखना", "90 दिन तक रील को डिलीट, आर्काइव या छिपाएँ नहीं। ऐसा करने पर आपके पहले 10 ऑर्डर पर 20% मिलेगा, और हम अंतर एडजस्ट करेंगे।"],
  ["विज्ञापन की जानकारी", "Instagram का \"Paid partnership\" लेबल चालू करें।"],
  ["सच्चा कंटेंट", "Palmara आज़माने की बात तभी कहें जब आपने सच में रीडिंग ली हो। वरना सैंपल रिपोर्ट दिखाएँ। नकली रिव्यू या रिएक्शन कभी इस्तेमाल न करें।"],
  ["क्या मना है", "नतीजों या पक्की भविष्यवाणी का वादा न करें, यह न कहें कि हथेली से बीमारी का पता चलता है या इलाज होता है, मृत्यु, बीमारी या तलाक का डर न दिखाएँ, लोगों को स्पैम न करें, और अपने ही लिंक से न खरीदें।"],
  ["कंटेंट का इस्तेमाल", "हम आपको क्रेडिट देकर आपकी रील Palmara के पेजों पर दोबारा पोस्ट कर सकते हैं। पेड विज्ञापन में इस्तेमाल करने से पहले आपसे पूछेंगे।"],
  ["फ़ॉलोअर्स की प्राइवेसी", "फ़ॉलोअर्स से हथेली की फ़ोटो, जन्म की जानकारी या पेमेंट की जानकारी कभी न माँगें। उन्हें palmara.in पर भेजें।"],
  ["डील खत्म करना", "हम में से कोई भी 7 दिन का नोटिस देकर इसे खत्म कर सकता है। तब तक के मान्य ऑर्डर का पेमेंट आपको मिलेगा।"],
  ["शर्तें टूटने पर", "जाँच के दौरान हम आपका लिंक रोक सकते हैं और उससे जुड़े ऑर्डर का पेमेंट रोककर रख सकते हैं। हम आपको कारण बताएँगे।"],
];

export default function CreatorTerms() {
  const hi = useLang().lang === "hi";
  return (
    <div className="theme-dark legal-page">
      <SiteHeader />
      <CreatorMotion />
      <main className="wrap wrap-narrow legal">
        <h1>{hi ? "क्रिएटर की शर्तें" : "Creator terms"}</h1>
        <p className="updated">{hi ? "आखिरी अपडेट: 27 दिसंबर 2026" : "Last updated: 27 December 2026"}</p>
        <p>{hi ? 'ये शर्तें तब लागू होती हैं जब आप क्रिएटर के तौर पर Palmara का प्रचार करते हैं। मंज़ूर हों, तो हमारे ईमेल पर "I agree" लिखकर जवाब दें।' : 'These terms apply when you promote Palmara as a creator. To accept them, reply "I agree" to our email.'}</p>
        {(hi ? HI : EN).map(([title, text], i) => (
          <section key={title} data-reveal style={{ "--lx-ease": "cubic-bezier(0.22, 1, 0.36, 1)" }}>
            <h2>{i + 1}. {title}</h2>
            <p>{text}</p>
          </section>
        ))}
        <p>{hi ? "कोई सवाल? hello@palmara.in पर लिखें।" : "Questions? Write to hello@palmara.in."}</p>
      </main>
      <SiteFooter creators />
    </div>
  );
}
