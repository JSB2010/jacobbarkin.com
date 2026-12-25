'use client';

import styles from "../utility.module.css";
import { type ReactNode, useState } from "react";
import { Signature } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import type { SignatureDefinition } from "./signatures-data";

// Only the gallery reflows the email tables. Copied and raw signatures keep their email-client CSS.
const previewHead = `<!doctype html><html lang="en"><head>
  <meta name="color-scheme" content="light dark">
  <base target="_blank">
  <style>
    body { margin: 0; min-height: 100vh; display: grid; align-items: center; overflow-wrap: anywhere; }
    @media (max-width: 460px) {
      tr:has(> :is(.kd-dot, .atk-dot)) > td { display: block; white-space: normal !important; }
      tr > td:is(.kd-dot, .atk-dot) { display: none; }
      tr > td:is(.kd-dot, .atk-dot) + td { margin-top: 5px; }
    }
  </style>
</head><body>`;

function CopyButton({
  label,
  onCopy,
  active,
}: {
  label: string;
  onCopy: () => Promise<void> | void;
  active: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onCopy}
      className={styles.button}
      data-active={active}
      aria-live="polite"
    >
      {active ? "Copied" : label}
    </button>
  );
}

function SignatureCard({ signature, siteBase }: { signature: SignatureDefinition; siteBase: string }) {
  const [state, setState] = useState<"" | "html" | "url">("");
  const [email, setEmail] = useState("");
  const rawUrl = `${siteBase}${signature.rawPath}`;
  const hasEmailPlaceholder = signature.html.includes("{{EMAIL}}");
  const address = email.trim().replaceAll("&", "&amp;").replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const preview = hasEmailPlaceholder && address
    ? signature.html.replaceAll("{{EMAIL}}", () => address)
    : signature.html;

  async function handleCopyHtml() {
    if (hasEmailPlaceholder && !email.trim()) {
      alert("Please enter your email address first.");
      return;
    }

    try {
      await navigator.clipboard.writeText(preview);
      setState("html");
      setTimeout(() => setState(""), 1800);
    } catch (error) {
      console.error("Unable to copy HTML", error);
      setState("");
      alert("Copy failed. Select and copy manually from the preview.");
    }
  }

  async function handleCopyUrl() {
    try {
      await navigator.clipboard.writeText(rawUrl);
      setState("url");
      setTimeout(() => setState(""), 1800);
    } catch (error) {
      console.error("Unable to copy URL", error);
      setState("");
      alert("Copy failed. Copy the URL displayed next to the button.");
    }
  }

  return (
    <article className={`${styles.section} ${styles.pair}`} aria-labelledby={`title-${signature.id}`}>
      <div>
        <h2 id={`title-${signature.id}`}>{signature.label}</h2>
        {signature.description && <p>{signature.description}</p>}
        {hasEmailPlaceholder && (
          <div className="mt-4">
            <label htmlFor={`email-${signature.id}`} className="mb-1 block font-medium">Your email</label>
            <input
              id={`email-${signature.id}`}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
        )}
        <div className="my-4 flex flex-wrap gap-2">
          <CopyButton label="Copy HTML" onCopy={handleCopyHtml} active={state === "html"} />
          <CopyButton label="Copy raw URL" onCopy={handleCopyUrl} active={state === "url"} />
        </div>
        <code className="block text-sm">{rawUrl}</code>
        <a className="text-link" href={signature.rawPath} target="_blank" rel="noreferrer">Open raw HTML</a>
      </div>
      {/* Parse email tables in their own document, independent of the site's markup and CSS. */}
      <iframe
        className={styles.preview}
        data-compact={!hasEmailPlaceholder}
        title={`Preview of ${signature.label}`}
        sandbox="allow-popups"
        srcDoc={`${previewHead}${preview}</body></html>`}
      />
    </article>
  );
}

export default function SignatureGallery({ signatures, siteBase, children }: {
  signatures: SignatureDefinition[];
  siteBase: string;
  children: ReactNode;
}) {
  return (
    <AdminShell
      title="Email signatures"
      description="Copy a signature’s HTML. If your email app uses a visual editor, open the raw HTML and copy what you see."
      icon={Signature}
      actions={<a className="text-link" href="#setup">How to add a signature</a>}
    >
      <div className={styles.page}>
        {signatures.map((signature) => (
          <SignatureCard key={signature.id} signature={signature} siteBase={siteBase} />
        ))}
        {children}
      </div>
    </AdminShell>
  );
}
