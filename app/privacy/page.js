"use client";

import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import { useLang } from "../components/LangProvider";

export default function PrivacyPage() {
  const { lang, tr } = useLang();

  return (
    <div className="theme-dark legal-page">
      <SiteHeader />
      <main className="wrap wrap-narrow legal" style={{ paddingTop: "var(--space-8)", paddingBottom: "var(--space-12)" }}>
        {lang === "hi" ? (
          <>
            <h1>गोपनीयता नीति</h1>
            <h2>आपकी हथेली की फ़ोटो</h2>
            <p>
              आपकी हथेली की फ़ोटो <strong>आपके ब्राउज़र में ही प्रोसेस होती है</strong>। यह
              कभी हमारे सर्वर पर अपलोड या संग्रहीत नहीं होती — केवल हाथ के आकार से जुड़े
              माप (जैसे उंगली/हथेली का अनुपात) भेजे जाते हैं, फ़ोटो नहीं।
            </p>
            <h2>हम क्या संग्रहीत करते हैं</h2>
            <p>
              आपका नाम, जन्म तिथि, जन्म समय (यदि दिया गया हो), जन्म स्थान, हाथ का आकार
              वर्गीकरण, और आपकी रीडिंग का पाठ — ये हमारे डेटाबेस में सुरक्षित रूप से
              संग्रहीत होते हैं ताकि आप अपनी रीडिंग एक्सेस कर सकें।
            </p>
            <h2>आपका अकाउंट</h2>
            <p>
              अगर आप लॉगिन करते हैं, तो हम आपका ईमेल और आपकी सेव की हुई जन्म जानकारी तब तक रखते
              हैं, जब तक आप उसे हटाने के लिए न कहें। Google से लॉगिन करने पर हमें Google से आपका
              नाम और ईमेल मिलता है, और कुछ नहीं। लॉगिन याद रखने के लिए हम एक कुकी का इस्तेमाल करते हैं।
            </p>
            <h2>भुगतान डेटा</h2>
            <p>
              भुगतान Razorpay द्वारा सीधे संसाधित किया जाता है। हम आपका कार्ड या बैंक
              विवरण कभी नहीं देखते या संग्रहीत नहीं करते।
            </p>
            <h2>वेबसाइट पर आने वालों की गिनती</h2>
            <p>
              हम Google Analytics का इस्तेमाल करते हैं, ताकि पता चले कि कितने लोग साइट
              पर आते हैं, कहाँ से आते हैं और कौन से पेज देखते हैं। इसके लिए Google कुकी का
              इस्तेमाल करता है। हम Google को आपका नाम, ईमेल, जन्म की जानकारी, हथेली की फ़ोटो,
              सवाल या रिपोर्ट का लिंक नहीं भेजते।
            </p>
            <h2>हम आपका डेटा नहीं बेचते</h2>
            <p>
              <strong>हम आपका व्यक्तिगत डेटा कभी किसी को नहीं बेचते, किराए पर नहीं देते,
              या किसी भी कारण से किसी के साथ व्यापार नहीं करते।</strong> आपकी जानकारी
              केवल आपकी रीडिंग तैयार करने और भेजने के लिए उपयोग की जाती है।
            </p>
            <h2>डेटा प्रतिधारण</h2>
            <p>
              हम आपकी रीडिंग और जानकारी इसलिए रखते हैं, ताकि आप उन्हें बाद में भी खोल सकें। आप जब चाहें, उन्हें हटाने के लिए कह सकते हैं।
            </p>
            <h2>डेटा हटाना</h2>
            <p>
              अपना डेटा हटवाने के लिए हमें{" "}
              <a href="mailto:hello@palmara.in">hello@palmara.in</a> पर लिखें।
            </p>
            <p className="updated">
              अंतिम अद्यतन: 2026
            </p>
          </>
        ) : (
          <>
            <h1>Privacy Policy</h1>
            <h2>Your palm photo</h2>
            <p>
              Your palm photo is <strong>processed entirely in your browser</strong>. It
              is never uploaded to or stored on our servers — only the derived
              hand-shape measurements (like finger-to-palm ratios) are sent, never the
              photo itself.
            </p>
            <h2>What we do store</h2>
            <p>
              Your name, date of birth, time of birth (if provided), place of birth,
              hand-shape classification, and your reading text — stored securely in our
              database so your reading can be retrieved.
            </p>
            <h2>Your account</h2>
            <p>
              If you log in, we keep your email and the birth details you save until you ask
              us to delete them. If you log in with Google, we use only your name and email
              from Google. We use one cookie to keep you logged in.
            </p>
            <h2>Payment data</h2>
            <p>
              Payments are processed directly by Razorpay. We never see or store your
              card or bank details.
            </p>
            <h2>Counting visitors</h2>
            <p>
              We use Google Analytics to see how many people visit, where they come from
              and which pages they open. Google uses cookies for this. We do not send
              Google your name, email, birth details, palm photo, questions or the link
              to your report.
            </p>
            <h2>We do not sell your data</h2>
            <p>
              <strong>We do not sell, rent, or trade your personal data to anyone, for
              any reason.</strong> Your information is used only to generate and deliver
              your reading.
            </p>
            <h2>Data retention</h2>
            <p>
              We keep your readings and details so you can open them again later. You can ask
              us to delete them at any time.
            </p>
            <h2>Deleting your data</h2>
            <p>
              To request deletion of your data, email us at{" "}
              <a href="mailto:hello@palmara.in">hello@palmara.in</a>.
            </p>
            <p className="updated">
              Last updated: 2026
            </p>
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
