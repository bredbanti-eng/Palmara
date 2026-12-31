"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLang } from "./LangProvider";
import { isLoggedIn } from "@/lib/useSavedDetails";

export default function AccountLink() {
  const { lang } = useLang();
  const [on, setOn] = useState(false);
  useEffect(() => {
    const look = () => setOn(isLoggedIn());
    look();
    window.addEventListener("pm-login", look);
    return () => window.removeEventListener("pm-login", look);
  }, []);
  const label = on ? (lang === "hi" ? "मेरा पालमारा" : "My Palmara") : lang === "hi" ? "लॉगिन" : "Log in";
  return (
    <Link href="/account" className={`acct ${on ? "is-on" : ""}`} aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.2" r="3.7" /><path d="M4.8 20c.6-3.9 3.5-6 7.2-6s6.6 2.1 7.2 6" /></svg>
    </Link>
  );
}
