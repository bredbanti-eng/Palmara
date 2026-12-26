import SiteHeader from "../../components/SiteHeader";

export const metadata = { title: "Creator terms | Palmara", robots: { index: false, follow: false } };

const TERMS = [
  ["Who can join", "You must be 18 or older, and own or manage the page you post from."],
  ["Commission", "You keep 100% of the ₹99 reading on your first 10 valid sales, then 20% of every reading sold. The ₹29 add-on is not included."],
  ["Valid sale", "A valid sale is a paid order made through your link. Refunded, cancelled and fake orders, and orders you place yourself, don't count."],
  ["Tracking", "We give you a unique Palmara link and a page where you can see your sales."],
  ["Payment", "We pay every week by UPI for the previous week's valid sales. If an order is refunded later, we adjust it in your next payment."],
  ["Script", "Pick a script from our library. You can use your own style, but please don't change the facts."],
  ["Review", "Send us your draft before posting. We reply within 24 hours."],
  ["Deadline", "Post within 3 days of confirming the deal. The time we take to review isn't counted."],
  ["After posting", "Send us the live link the same day."],
  ["Auto-reply", "Set up an automatic reply so that anyone who comments LINK gets your own Palmara link. Keep it on while the reel is live."],
  ["Keeping the reel", "Don't delete, archive or hide the reel for 90 days. If you do, your first 10 sales are paid at 20% instead of 100%, and we adjust the difference."],
  ["Disclosure", "Turn on Instagram's \"Paid partnership\" label."],
  ["Honest content", "Only say you tried Palmara if you really took a reading. Otherwise, show the sample report. Never use fake reviews or reactions."],
  ["Not allowed", "Don't promise results or guaranteed predictions, use fear about death, illness or divorce, spam people, or buy through your own link."],
  ["Content use", "We may repost your reel on Palmara's pages with credit to you. We will ask before using it in paid ads."],
  ["Follower privacy", "Never ask followers for palm photos, birth details or payment details. Send them to palmara.in instead."],
  ["Ending the deal", "Either of us can end this with 7 days' notice. You will still be paid for valid sales made until then."],
  ["If terms are broken", "We may pause your link and hold payment for the affected sales while we check. We will tell you why."],
];

export default function CreatorTerms() {
  return (
    <div className="theme-dark legal-page">
      <SiteHeader />
      <main className="wrap wrap-narrow legal">
        <h1>Creator terms</h1>
        <p className="updated">Last updated: 26 December 2026</p>
        <p>These terms apply when you promote Palmara as a creator. To accept them, reply &quot;I agree&quot; to our email.</p>
        {TERMS.map(([title, text], i) => (
          <section key={title}>
            <h2>{i + 1}. {title}</h2>
            <p>{text}</p>
          </section>
        ))}
        <p>Questions? Write to hello@palmara.in.</p>
      </main>
    </div>
  );
}
