"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "../utility.module.css";
import { AdminShell } from "@/components/admin/admin-shell";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import {
  Check,
  Copy,
  Code,
  Sparkles,
  FileText,
  Sun,
  Moon,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type PreviewTheme = "auto" | "light" | "dark";
type VariantId = "prominent" | "chip" | "badge" | "logo" | "minimal" | "text";

type EmbedPageClientProps = {
  instructionsText: string;
};

const codeExamples = {
  basic: `<!-- Add once to your HTML -->\n<script src="https://jacobbarkin.com/embed/credit.js"><\/script>\n<jb-credit></jb-credit>`,
  auto: `<!-- Auto-inject at bottom of the page -->\n<script src="https://jacobbarkin.com/embed/credit.js" data-auto><\/script>`,
  react: `// React / Next.js\nimport { useEffect } from 'react';\n\nuseEffect(() => {\n  const script = document.createElement('script');\n  script.src = 'https://jacobbarkin.com/embed/credit.js';\n  document.head.appendChild(script);\n}, []);\n\n// In your JSX:\n<jb-credit></jb-credit>`,
  vue: `// Vue\nimport { onMounted } from 'vue';\n\nonMounted(() => {\n  const script = document.createElement('script');\n  script.src = 'https://jacobbarkin.com/embed/credit.js';\n  document.head.appendChild(script);\n});\n\n// In your template:\n<jb-credit></jb-credit>`,
  custom: `<!-- Custom example -->\n<script src="https://jacobbarkin.com/embed/credit.js"><\/script>\n<jb-credit\n  data-variant="badge"\n  data-size="large"\n  data-align="left"\n  data-theme="dark"\n  data-site="client-marketing-site"\n  data-page-group="footer"\n  data-experiment="credit-v3-a">\n</jb-credit>`,
  fixed: `<!-- Fixed footer with offset -->\n<script src="https://jacobbarkin.com/embed/credit.js"><\/script>\n<jb-credit data-position="fixed" data-bottom-offset="16px"></jb-credit>`,
};

const variantDemos: { id: VariantId; label: string; description: string; badge?: string }[] = [
  {
    id: "prominent",
    label: "Prominent",
    description: "A larger logo alongside the credit.",
    badge: "Default",
  },
  {
    id: "chip",
    label: "Chip",
    description: "A compact credit with an animated border.",
  },
  {
    id: "badge",
    label: "Badge",
    description: "Stacked layout with a large logo for sidebars.",
  },
  {
    id: "logo",
    label: "Logo Only",
    description: "Just the logo for a minimalist mark.",
  },
  {
    id: "minimal",
    label: "Minimal",
    description: "Text-only until hover, great for subtle footers.",
  },
  {
    id: "text",
    label: "Text",
    description: "A text link with a blue and green name.",
  },
];

const themeOptions: { value: PreviewTheme; label: string; icon: LucideIcon }[] = [
  { value: "auto", label: "Auto", icon: Sparkles },
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
];

export default function EmbedPageClient({ instructionsText }: EmbedPageClientProps) {
  const [copied, setCopied] = useState<string | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState(false);
  const [previewTheme, setPreviewTheme] = useState<PreviewTheme>("auto");

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "/embed/credit.js";
    // The preview should not register installations or apply client rules.
    script.setAttribute("data-no-track", "");
    script.setAttribute("data-no-rules", "");
    script.async = true;
    script.onerror = () => setPreviewError(true);
    document.head.appendChild(script);
    return () => {
      document.head.removeChild(script);
    };
  }, []);

  const copyToClipboard = async (text: string, id: string) => {
    setCopyError(null);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        const previous = document.activeElement;
        try {
          textarea.select();
          if (!document.execCommand("copy")) throw new Error("Copy unavailable");
        } finally {
          textarea.remove();
          if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
        }
      }
      setCopied(id);
      setTimeout(() => setCopied(current => current === id ? null : current), 2000);
    } catch {
      setCopied(null);
      setCopyError(id);
    }
  };

  const previewThemeAttr = previewTheme === "auto" ? undefined : previewTheme;

  return (
    <AdminShell
      title="Designer credit"
      description="Preview the “Designed by Jacob Barkin” credit, then copy the code."
      icon={Code}
      actions={<a className="text-link" href="#install">Get the code</a>}
    >
      <div className={styles.page}>
        <section className={styles.section}>
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-4">
            <h2>Preview styles</h2>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Preview theme">
              {themeOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={styles.button}
                  aria-pressed={previewTheme === option.value}
                  onClick={() => setPreviewTheme(option.value)}
                >
                  <option.icon className="w-4 h-4" />
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          {previewError && <p role="alert">The previews couldn’t load. The installation code is still available below.</p>}
          <div className="grid gap-4 md:grid-cols-2">
            {variantDemos.map((variant) => (
              <div
                key={variant.id}
                className={styles.panel}
              >
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <p className="font-semibold text-[var(--ink)]">{variant.label}</p>
                  {variant.badge && (
                    <span className="px-2 py-0.5 bg-muted text-[var(--muted-ink)] text-xs rounded-full">
                      {variant.badge}
                    </span>
                  )}
                </div>
                <jb-credit data-variant={variant.id} data-theme={previewThemeAttr} />
                <p className="text-sm text-[var(--subtle)] mt-3">{variant.description}</p>
              </div>
            ))}
          </div>
        </section>

        <div className={`${styles.pair} ${styles.section}`}>
          <section>
            <h2>Sizes</h2>
            <div className="grid gap-4">
              <div className={styles.panel}>
                <p className="text-sm text-[var(--muted-ink)] mb-2">Small</p>
                <jb-credit data-variant="chip" data-size="small" data-theme={previewThemeAttr} />
              </div>
              <div className={styles.panel}>
                <p className="text-sm text-[var(--muted-ink)] mb-2">Default</p>
                <jb-credit data-variant="chip" data-size="default" data-theme={previewThemeAttr} />
              </div>
              <div className={styles.panel}>
                <p className="text-sm text-[var(--muted-ink)] mb-2">Large</p>
                <jb-credit data-variant="chip" data-size="large" data-theme={previewThemeAttr} />
              </div>
            </div>
          </section>

          <section>
            <h2>Key options</h2>
            <div className="grid gap-3 sm:gap-4">
              <div className="border-b border-[var(--line)] pb-3 last:border-0">
                <code className="bg-muted px-1.5 py-0.5 rounded text-sm">data-variant</code>
                <p className="text-sm text-[var(--muted-ink)] mt-1">
                  <strong className="text-foreground">prominent</strong> (default) | chip | badge | logo | minimal | text
                </p>
              </div>
              <div className="border-b border-[var(--line)] pb-3 last:border-0">
                <code className="bg-muted px-1.5 py-0.5 rounded text-sm">data-size</code>
                <p className="text-sm text-[var(--muted-ink)] mt-1">small | <strong className="text-foreground">default</strong> | large</p>
              </div>
              <div className="border-b border-[var(--line)] pb-3 last:border-0">
                <code className="bg-muted px-1.5 py-0.5 rounded text-sm">data-align</code>
                <p className="text-sm text-[var(--muted-ink)] mt-1">left | <strong className="text-foreground">center</strong> | right</p>
              </div>
              <div className="border-b border-[var(--line)] pb-3 last:border-0">
                <code className="bg-muted px-1.5 py-0.5 rounded text-sm">data-theme</code>
                <p className="text-sm text-[var(--muted-ink)] mt-1"><strong className="text-foreground">auto</strong> | light | dark</p>
              </div>
              <div className="border-b border-[var(--line)] pb-3 last:border-0">
                <code className="bg-muted px-1.5 py-0.5 rounded text-sm">data-position</code>
                <p className="text-sm text-[var(--muted-ink)] mt-1"><strong className="text-foreground">inline</strong> | fixed (sticky footer bar)</p>
              </div>
              <div className="border-b border-[var(--line)] pb-3 last:border-0">
                <code className="bg-muted px-1.5 py-0.5 rounded text-sm">data-effects</code>
                <p className="text-sm text-[var(--muted-ink)] mt-1"><strong className="text-foreground">full</strong> | none</p>
              </div>
              <div className="border-b border-[var(--line)] pb-3 last:border-0">
                <code className="bg-muted px-1.5 py-0.5 rounded text-sm">data-no-track</code>
                <p className="text-sm text-[var(--muted-ink)] mt-1">
                  Disable analytics tracking for this embed. The embed also honors Global Privacy Control for telemetry.
                </p>
              </div>
              <div className="border-b border-[var(--line)] pb-3 last:border-0">
                <code className="bg-muted px-1.5 py-0.5 rounded text-sm">data-site / data-page-group / data-experiment</code>
                <p className="text-sm text-[var(--muted-ink)] mt-1">Optional install identity, grouped reporting, and experiment labels for the admin dashboard.</p>
              </div>
            </div>
          </section>
        </div>

        <section id="install" className={styles.section}>
          <h2>Get the code</h2>
          <Tabs defaultValue="basic" className="w-full">
            <TabsList aria-label="Installation examples" className="grid h-auto w-full grid-cols-[repeat(auto-fit,minmax(min(100%,7.5rem),1fr))] gap-2">
              <TabsTrigger value="basic">Basic</TabsTrigger>
              <TabsTrigger value="auto">Auto-inject</TabsTrigger>
              <TabsTrigger value="react">React</TabsTrigger>
              <TabsTrigger value="vue">Vue</TabsTrigger>
              <TabsTrigger value="custom">Custom</TabsTrigger>
              <TabsTrigger value="fixed">Fixed</TabsTrigger>
            </TabsList>
            {Object.entries(codeExamples).map(([key, code]) => (
              <TabsContent key={key} value={key} className="mt-4">
                <div className="relative">
                  <pre tabIndex={0} className={styles.panel}>
                    <code>{code}</code>
                  </pre>
                  <button type="button" className={`${styles.button} mt-3`} aria-live="polite"
                    onClick={() => copyToClipboard(code, key)}
                  >
                    {copied === key ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span className="ml-1">{copied === key ? "Copied!" : "Copy"}</span>
                  </button>
                  {copyError === key && <p role="alert">Couldn’t copy. Select the code above and copy it manually.</p>}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </section>

        <section className={styles.section}>
          <h2>Compatibility and privacy</h2>
          <p className="mb-4">
            The credit works with plain HTML, React, Vue and sites that support custom scripts.
            It uses a shadow DOM to keep its styles separate and can follow the device theme.
          </p>
          <p>
            The embed sends operational telemetry by default, including page URL, referrer, UTM parameters,
            viewport/device context, language, timezone offset, embed configuration, impressions, clicks,
            errors, and heartbeat events. Site owners can disable telemetry with{" "}
            <code className="bg-muted px-1 rounded">data-no-track</code>, and visitors using Global Privacy
            Control will not send embed analytics or heartbeat telemetry. See the{" "}
            <Link href="/privacy" className="font-medium text-[var(--blue)] underline">
              Privacy Policy
            </Link>{" "}
            for details.
          </p>
        </section>

        <section className={styles.section}>
          <h2 className="flex items-center gap-2">
            <FileText size={22} aria-hidden /> Instructions for AI assistants
          </h2>
          <p className="mb-4">Copy these instructions into your assistant to add the credit to a website.</p>
          <div>
            <pre tabIndex={0} className={styles.panel}>
              <code>{instructionsText}</code>
            </pre>
            <button type="button" className={`${styles.button} mt-3`} aria-live="polite"
              onClick={() => copyToClipboard(instructionsText, "instructions")}
            >
              {copied === "instructions" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span className="ml-1">{copied === "instructions" ? "Copied!" : "Copy All"}</span>
            </button>
            {copyError === "instructions" && <p role="alert">Couldn’t copy. Select the instructions above and copy them manually.</p>}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
