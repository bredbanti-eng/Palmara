import Link from "next/link";
import SiteHeader from "../components/SiteHeader";
import { REPORT_SECTIONS } from "@/lib/reportSections";

export const metadata = { title: "Sample report | Palmara", robots: { index: false, follow: false } };

// Written by hand to show the format. This is not a real customer's reading.
const SAMPLE = {
  personality: "Your Earth hand, with a square palm and shorter fingers, is traditionally linked to steadiness. You like plans that work in real life. Your heart line curves gently towards the index finger, which is read as warmth that shows more in what you do than in what you say.",
  career: "Your fate line begins in the middle of the palm instead of at the wrist. This is often read as someone who finds their direction after trying a few paths. Roles where people depend on you may suit you better than roles that change every month.",
  wealth: "Earth hands are traditionally linked to careful habits with money. You may prefer slow and safe over quick and exciting. The question to ask yourself is whether being careful sometimes stops you from starting.",
  love: "A curved heart line is read as someone who cares openly once trust is there. You may take time to let people in. With the right person, small daily gestures matter more to you than big promises.",
  challenges: "Your head line runs straight across the palm, which is linked to clear, practical thinking. The same strength can make you overthink feelings. Letting someone else take the lead once in a while could be good practice.",
};
const YEARS = [["2027", "Building: a year to finish what you started"], ["2028", "Connection: relationships take the front seat"], ["2029", "Direction: a clearer sense of the work you want"]];

export default function SampleReport() {
  return (
    <div className="theme-dark legal-page">
      <SiteHeader />
      <main className="wrap wrap-narrow legal">
        <h1>Sample report</h1>
        <p><strong>This is a sample, not a real customer&apos;s reading.</strong> We wrote it to show what a Palmara report looks like. It is shorter than a real one.</p>
        <p className="updated">Sample hand: Earth type, curved heart line, straight head line</p>
        {REPORT_SECTIONS.map((sec) => (
          <section key={sec.id}>
            <h2>{sec.title.en}</h2>
            {SAMPLE[sec.id] ? <p>{SAMPLE[sec.id]}</p> : <ul>{YEARS.map(([y, t]) => <li key={y}><strong>{y}</strong>: {t}</li>)}</ul>}
          </section>
        ))}
        <p>Palm reading is a tradition for reflection, not a scientifically proven prediction.</p>
        <p><Link href="/get-reading" className="lx-btn" style={{ background: "#f6d77a", color: "#4a0d16" }}>Get My Reading</Link></p>
      </main>
    </div>
  );
}
