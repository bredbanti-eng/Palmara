// Visitor counting (Google Analytics through the Google tag GTM-PDLPRKZF).
// Report links are private: anyone who has one can open the report. So the
// address sent to Google never contains a report id, a gift credit or any
// other query value, only the campaign tags in KEEP.
export const TAG_ID = "GTM-PDLPRKZF";
const KEEP = /^(utm_(source|medium|campaign|content|term|id)|gclid|fbclid|ref)$/;

export function cleanUrl(href) {
  const u = new URL(href, window.location.origin);
  const path = u.pathname.replace(/^\/report\/.+/, "/report/view");
  const q = new URLSearchParams();
  u.searchParams.forEach((v, k) => KEEP.test(k) && q.set(k, v));
  return u.origin + path + (q.size || [...q].length ? `?${q}` : "");
}

function gtag() {
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

let started = false;
export function startTracking() {
  if (started || typeof window === "undefined") return;
  if (/^(localhost|127\.)/.test(window.location.hostname) && !window.__trackLocal) return;
  started = true;
  window.dataLayer = window.dataLayer || [];
  let ref = "";
  try {
    ref = document.referrer ? cleanUrl(document.referrer) : "";
  } catch {}
  const set = (href) => gtag("set", { page_location: cleanUrl(href), page_referrer: ref });
  // Counting only: nothing for ads, and no user details (email, phone) to Google.
  gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  gtag("set", "allow_google_signals", false);
  gtag("set", "allow_ad_personalization_signals", false);
  set(window.location.href);

  // Next.js changes pages with pushState. Give Google the cleaned address
  // before the change happens, because it reads the address right after it.
  for (const m of ["pushState", "replaceState"]) {
    const original = window.history[m];
    window.history[m] = function (state, title, url) {
      try {
        const next = cleanUrl(url ? new URL(url, window.location.href).href : window.location.href);
        const now = cleanUrl(window.location.href);
        if (next !== now) ref = now;
        set(next);
      } catch {}
      return original.apply(this, arguments);
    };
  }
  window.addEventListener("popstate", () => set(window.location.href), true);

  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtm.js?id=${TAG_ID}`;
  document.head.appendChild(s);
  gtag("js", new Date());
}

// Never pass names, emails, birth details, questions or report ids here.
export function track(event, params = {}) {
  try {
    if (started) gtag("event", event, params);
  } catch {}
}
