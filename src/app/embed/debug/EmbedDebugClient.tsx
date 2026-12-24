"use client";

import { useMemo, useState } from "react";
import { Copy } from "lucide-react";

import styles from "../../utility.module.css";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const defaultSnippet = `<script src="https://jacobbarkin.com/embed/credit.js" data-auto data-site="client-marketing-site" data-page-group="landing" data-debug></script>`;

export default function EmbedDebugClient() {
  const [snippet, setSnippet] = useState(defaultSnippet);
  const [copyStatus, setCopyStatus] = useState("");
  const [pageUrl, setPageUrl] = useState("https://example.com/landing?utm_campaign=spring");

  const diagnostics = useMemo(() => {
    const issues: string[] = [];
    const recommendations: string[] = [];

    if (!snippet.includes("credit.js")) {
      issues.push("Missing `credit.js` script reference.");
    }
    if ((snippet.match(/credit\.js/g) || []).length > 1) {
      issues.push("Multiple embed script references detected. Use one script tag per page.");
    }
    if (snippet.includes("data-auto") && snippet.includes("<jb-credit")) {
      issues.push("`data-auto` plus a manual `<jb-credit>` element can double-render the credit.");
    }
    if (!snippet.includes("data-site")) {
      recommendations.push("Add `data-site` for stable installation identity and cleaner site grouping.");
    }
    if (!snippet.includes("data-page-group")) {
      recommendations.push("Add `data-page-group` to group landing pages, docs, or footers together.");
    }
    if (!snippet.includes("data-debug")) {
      recommendations.push("Add `data-debug` while integrating to inspect rule evaluation and runtime behavior.");
    }
    recommendations.push("If your site uses strict CSP, allow `https://jacobbarkin.com` in `script-src` and `connect-src`.");
    recommendations.push("If you only want visibility without UI, use `data-variant=\"data-only\"`.");

    return { issues, recommendations };
  }, [snippet]);

  return (
    <div className={`${styles.pair} ${styles.section}`}>
      <div>
        <h2><label htmlFor="snippet">Install snippet</label></h2>
        <Textarea id="snippet" value={snippet} onChange={(event) => { setSnippet(event.target.value); setCopyStatus(""); }} className="font-mono" />
        <button type="button" className={`${styles.button} mt-3`} onClick={async () => {
          try {
            await navigator.clipboard.writeText(snippet);
            setCopyStatus("Snippet copied.");
          } catch {
            setCopyStatus("Couldn’t copy. Select the snippet above and copy it manually.");
          }
        }}>
          <Copy size={17} aria-hidden /> Copy snippet
        </button>
        <p role="status">{copyStatus}</p>
        <div className="mt-8">
          <h2><label htmlFor="page-url">Page URL</label></h2>
          <Input id="page-url" value={pageUrl} onChange={(event) => setPageUrl(event.target.value)} />
          <h3 className="mt-5">Simulated page</h3>
          <p>{pageUrl}</p>
        </div>
      </div>
      <section>
        <h2>Checks</h2>
        <div className={styles.panel} aria-live="polite">
          <h3>Detected issues</h3>
          {diagnostics.issues.length === 0 ? (
            <p className="text-[var(--green)]">No obvious snippet issues detected.</p>
          ) : (
            <ul className="list-disc space-y-2 pl-5 text-rose-800 dark:text-rose-300">
              {diagnostics.issues.map((issue) => <li key={issue}>{issue}</li>)}
            </ul>
          )}
          <h3 className="mt-6">Recommendations</h3>
          <ul className="list-disc space-y-2 pl-5">
            {diagnostics.recommendations.map((recommendation) => <li key={recommendation}>{recommendation}</li>)}
          </ul>
        </div>
        <h3 className="mt-6">Expected telemetry</h3>
        <ul className="list-disc space-y-2 pl-5">
          <li>The script generates <code>session_id</code> and <code>page_view_id</code> automatically.</li>
          <li>It passes through <code>data-site</code>, <code>data-page-group</code> and <code>data-experiment</code> when present.</li>
          <li>Use <code>data-no-track</code> to disable tracking of rule evaluation and replacement events.</li>
        </ul>
      </section>
    </div>
  );
}
