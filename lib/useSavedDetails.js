"use client";

import { useEffect, useRef } from "react";

export const isLoggedIn = () => typeof document !== "undefined" && /(^|; )pm_in=1/.test(document.cookie);

// Fills a form with a logged-in person's saved details, once.
export function useSavedDetails(fill) {
  const run = useRef(fill);
  useEffect(() => {
    if (!isLoggedIn()) return;
    let on = true;
    fetch("/api/account").then((r) => r.json()).then((d) => { if (on && d.account) run.current(d.account); }).catch(() => {});
    return () => { on = false; };
  }, []);
}
