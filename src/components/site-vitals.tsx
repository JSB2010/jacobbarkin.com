"use client";

import { useReportWebVitals } from "next/web-vitals";

// Use only fixed page groups. No URL, referrer, element, metric ID or session
// identifier is sent to the Worker. Only measure pages open to visitors.
const groups = new Set(["about", "advocacy", "contact", "projects", "writing", "public-transportation"]);

const report: Parameters<typeof useReportWebVitals>[0] = ({ name, value }) => {
  if (!["LCP", "INP", "CLS"].includes(name) || !Number.isFinite(value)) return;
  if (navigator.doNotTrack === "1" || ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl)) return;
  if (!["jacobbarkin.com", "www.jacobbarkin.com", "jacobbarkin-staging.jacobbarkin.workers.dev"].includes(location.hostname)) return;
  const section = location.pathname.split("/")[1];
  if (section && !groups.has(section)) return;

  const data = {
    page: section || "home",
    viewport: window.innerWidth < 768 ? "small" : "large",
    metric: name,
    value: name === "CLS" ? Number(value.toFixed(4)) : Math.round(value),
  };
  void fetch("/api/vitals", {
    method: "POST", keepalive: true, redirect: "error", referrerPolicy: "no-referrer",
    credentials: location.hostname.endsWith(".workers.dev") ? "same-origin" : "omit",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
  }).catch(() => { /* An offline visitor can continue using the site. */ });
};

export default function SiteVitals() {
  useReportWebVitals(report);
  return null;
}
