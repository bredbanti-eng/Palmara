import fs from "fs/promises";
import path from "path";

// Static, non-personalized booklet — read once per send rather than kept in
// memory, since this route runs cold on serverless most of the time anyway.
async function getMantraCompanionBase64() {
  const filePath = path.join(process.cwd(), "public", "mantra-companion.pdf");
  const buffer = await fs.readFile(filePath);
  return buffer.toString("base64");
}

// Sends the report via Resend (3,000 free emails/month, permanent free tier).
// Get RESEND_API_KEY from https://resend.com/api-keys after verifying a
// sending domain (e.g. hello@palmara.in) in their dashboard.
// "You might also like" footer for every purchase email.
function alsoLike(lang, site) {
  const items =
    lang === "hi"
      ? [["कुंडली मिलान", "₹149", "/buy/milan"], ["2027 भविष्यफल", "₹99", "/buy/forecast_2027"], ["प्रेम + धन + करियर", "₹199", "/buy/trio"]]
      : [["Kundli Milan", "₹149", "/buy/milan"], ["2027 Forecast", "₹99", "/buy/forecast_2027"], ["Love + Money + Career", "₹199", "/buy/trio"]];
  const links = items.map(([n, p, h]) => `<a href="${site}${h}" style="color:#7A1220;font-weight:bold;">${n}</a> (${p})`).join(" &nbsp;·&nbsp; ");
  return `<div style="margin-top:22px;padding-top:14px;border-top:1px solid #E2C38A;font-size:13px;color:#5A4531;">${lang === "hi" ? "आपको ये भी पसंद आ सकते हैं:" : "You might also like:"}<br/>${links}</div>`;
}

export async function sendReportEmail({ to, name, lang, reportId, teaserText, pdfBase64, addonMantra, productName }) {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://palmara.in";
  const reportUrl = `${site}/report/${reportId}`;
  const more = alsoLike(lang, site);

  const subjectLine =
    lang === "hi" ? "आपकी पालमारा रीडिंग तैयार है" : "Your Palmara reading is ready";

  // PDF-first on purpose: it's attached right here, opens with zero
  // clicks/login. The "view online" link is kept as a lightweight secondary
  // mention (not a big CTA button) so the "revisit anytime via your link"
  // promise on-site still holds once this is deployed — just not the
  // headline action anymore.
  const addonLineHtml = addonMantra
    ? lang === "hi"
      ? `<p>आपकी मंत्र साथी किताब भी इसी ईमेल में एक अलग PDF के रूप में संलग्न है।</p>`
      : `<p>Your Mantra Companion booklet is attached too, as a separate PDF in this same email.</p>`
    : "";

  const bodyHtml =
    lang === "hi"
      ? `<div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background:#591019; padding:24px; text-align:center;">
            <h1 style="color:#FBF1DC; font-family: Georgia, serif; margin:0;">पालमारा</h1>
          </div>
          <div style="padding:24px; color:#2B1B12;">
            <p>नमस्ते ${name || ""},</p>
            <p>आपकी पूरी रीडिंग तैयार है — यह इस ईमेल के साथ PDF के रूप में संलग्न है, तुरंत खोलने या सहेजने के लिए तैयार।</p>
            ${addonLineHtml}
            <p style="font-size:13px; color:#5A4531; margin-top:20px;">आप इसे ऑनलाइन भी कभी भी <a href="${reportUrl}" style="color:#7A1220;">इस लिंक</a> पर देख सकते हैं।</p>
            ${more}
          </div>
        </div>`
      : `<div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background:#591019; padding:24px; text-align:center;">
            <h1 style="color:#FBF1DC; font-family: Georgia, serif; margin:0;">Palmara</h1>
          </div>
          <div style="padding:24px; color:#2B1B12;">
            <p>Hi ${name || ""},</p>
            <p>Your full reading is ready — it's attached to this email as a PDF, ready to open or save right away.</p>
            ${addonLineHtml}
            <p style="font-size:13px; color:#5A4531; margin-top:20px;">You can also view it online anytime at <a href="${reportUrl}" style="color:#7A1220;">this link</a>.</p>
            ${more}
          </div>
        </div>`;

  // Birth-details-only purchase (Kundli Milan, forecast, deep-dives…):
  // no PDF yet, so the email is a link to open it.
  if (productName) {
    const btn = `<p style="margin:24px 0;"><a href="${reportUrl}" style="background:#D9A63A;color:#4A0D16;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:bold;">${lang === "hi" ? "अपनी रीडिंग खोलें" : "Open your reading"}</a></p>`;
    const html = `<div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background:#160709; padding:24px; text-align:center; border-bottom:2px solid #D9A63A;"><h1 style="color:#F6D77A; font-family: Georgia, serif; margin:0;">Palmara</h1></div>
      <div style="padding:24px; color:#2B1B12;">
        <p>${lang === "hi" ? "नमस्ते" : "Hi"} ${name || ""},</p>
        <p>${lang === "hi" ? `आपकी <b>${productName}</b> तैयार है। नीचे दिए बटन से इसे खोलें। वहीं से आप इसकी PDF भी डाउनलोड कर सकते हैं।` : `Your <b>${productName}</b> is ready. Open it with the button below. You can download it as a PDF from there too.`}</p>
        ${btn}
        <p style="font-size:13px; color:#5A4531;">${lang === "hi" ? "यह लिंक संभाल कर रखें, आप इसे कभी भी खोल सकते हैं:" : "Keep this link, you can open it anytime:"} <a href="${reportUrl}" style="color:#7A1220;">${reportUrl}</a></p>
        ${more}
      </div></div>`;
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: "Palmara <hello@palmara.in>", to: [to], subject: lang === "hi" ? `आपकी ${productName} तैयार है` : `Your ${productName} is ready`, html }),
    });
    return { sent: res.ok };
  }

  const payload = {
    from: "Palmara <hello@palmara.in>",
    to: [to],
    subject: subjectLine,
    html: bodyHtml,
  };

  if (pdfBase64) {
    payload.attachments = [
      {
        filename: "Palmara-reading.pdf",
        content: pdfBase64,
      },
    ];
  }

  if (addonMantra) {
    try {
      payload.attachments = [
        ...(payload.attachments || []),
        {
          filename: "Palmara-Mantra-Companion.pdf",
          content: await getMantraCompanionBase64(),
        },
      ];
    } catch (err) {
      console.error("Could not attach Mantra Companion PDF:", err);
    }
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error("Resend send failed:", errText);
    return { sent: false };
  }

  return { sent: true };
}
