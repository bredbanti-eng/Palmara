"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Loads (or triggers writing of) the detailed paid report for one language.
// The server caches it, so later calls return instantly.
export function useFullReport(reportId, lang, enabled) {
  const [state, setState] = useState({ full: null, loading: false, error: null, lang: null });
  const reqRef = useRef(0);

  const load = useCallback(async () => {
    if (!reportId) return;
    const req = ++reqRef.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const res = await fetch("/api/report/full", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reportId, lang }),
        });
        const data = await res.json().catch(() => ({}));
        if (req !== reqRef.current) return;
        if (res.ok && data.full) return setState({ full: data.full, loading: false, error: null, lang });
        if (attempt === 2 || res.status === 403) return setState({ full: null, loading: false, error: data.error || "failed", lang });
      } catch {
        if (attempt === 2) return setState({ full: null, loading: false, error: "network", lang });
      }
      await new Promise((r) => setTimeout(r, 5000));
    }
  }, [reportId, lang]);

  useEffect(() => {
    if (enabled && reportId) load();
  }, [enabled, reportId, lang, load]);

  return { ...state, full: state.lang === lang ? state.full : null, retry: load };
}
