"use client";
import UnlockLanguageModal from "../components/UnlockLanguageModal";
export default function T() {
  return <main className="theme-dark" style={{ minHeight: "100vh" }}><UnlockLanguageModal open loading={false} onContinue={(x) => { window.__picked = x; }} onClose={() => {}} /></main>;
}
