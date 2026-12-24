"use client";

import { useReportWebVitals } from "next/web-vitals";

// Use only fixed page groups. No URL, referrer, element, metric ID or session
// identifier is sent to the Worker. Only measure pages open to visitors.
const groups = new Set(["about", "advocacy", "contact", "projects", "writing", "public-transportation"]);

// A metric can arrive after a client-side navigation. Keep the section of
// the original document, even when hydration starts on a different route.
export function documentSection(pathname: string, navigationUrl?: string) {
  const path = navigationUrl ? new URL(navigationUrl).pathname : pathname;
  const section = path.split("/")[1];
  if (path === "/") return "home";
  return groups.has(section) ? section : null;
}

const page = typeof window === "undefined" ? null
  : documentSection(location.pathname, performance.getEntriesByType?.("navigation")[0]?.name);

const report: Parameters<typeof useReportWebVitals>[0] = ({ name, value }) => {
  if (!page || !["LCP", "INP", "CLS"].includes(name) || !Number.isFinite(value)) return;
  if (navigator.doNotTrack === "1" || ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl)) return;
  // A Preview and a production version URL share a hostname pattern.
  // Keep test traffic out of the public measurements.
  if (!["jacobbarkin.com", "www.jacobbarkin.com"].includes(location.hostname)) return;

  const data = {
    page,
    viewport: window.innerWidth < 768 ? "small" : "large",
    metric: name,
    value: name === "CLS" ? Number(value.toFixed(4)) : Math.round(value),
  };
  void fetch("/api/vitals", {
    method: "POST", keepalive: true, redirect: "error", referrerPolicy: "no-referrer",
    credentials: "omit",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
  }).catch(() => { /* An offline visitor can continue using the site. */ });
};

export default function SiteVitals() {
  useReportWebVitals(report);
  return null;
}
