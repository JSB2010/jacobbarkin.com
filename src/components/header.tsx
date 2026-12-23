"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, Menu, X } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { useHydrated } from "@/hooks/use-hydrated";
import Wordmark from "./wordmark";
import styles from "./navigation.module.css";

const sections = [
  ["Home", "/"], ["About", "/about"], ["Writing", "/writing"],
  ["Advocacy", "/advocacy"], ["Projects", "/projects"], ["Contact", "/contact"],
];

const archive = new Set(["/macos-apple-tv", "/raspberry-pi-homelab", "/macbook-pro-opencore", "/portfolio-website"]);

function currentSection(path: string) {
  if (path === "/public-transportation") return "/writing";
  if (archive.has(path)) return "/projects";
  return "/" + path.split("/")[1];
}

function Navigation({ mobile, close }: { mobile?: boolean; close?: () => void }) {
  const path = usePathname() ?? "/";
  const current = currentSection(path);
  return (
    <nav aria-label="Main" className={mobile ? styles.mobileLinks : styles.links}>
      {sections.map(([label, href]) => (
        <Link key={href} href={href} prefetch={href === "/" ? false : null} onNavigate={close}
          aria-current={path === href ? "page" : current === href ? "location" : undefined}>
          {label}
          {mobile && (href === current
            ? <span className={styles.station} aria-hidden />
            : <ArrowRight size={19} aria-hidden />)}
        </Link>
      ))}
    </nav>
  );
}

export default function Header() {
  const ready = useHydrated();
  const [fallbackOpen, setFallbackOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const path = usePathname() ?? "/";
  const trigger = useRef<HTMLButtonElement>(null);
  const navigating = useRef(false);

  useEffect(() => {
    const pointer = () => document.documentElement.setAttribute("data-pointer", "");
    const instant = () => document.documentElement.removeAttribute("data-pointer");
    const dismiss = () => { instant(); setOpen(false); };
    document.addEventListener("pointerdown", pointer, true);
    document.addEventListener("keydown", instant, true);
    window.addEventListener("popstate", dismiss);
    return () => {
      document.removeEventListener("pointerdown", pointer, true);
      document.removeEventListener("keydown", instant, true);
      window.removeEventListener("popstate", dismiss);
    };
  }, []);

  // Match the container query even when only the text size has changed.
  useEffect(() => {
    const button = trigger.current;
    if (!open || !button) return;
    const observer = new ResizeObserver(() => {
      if (!button.offsetWidth) setOpen(false);
    });
    observer.observe(button);
    return () => observer.disconnect();
  }, [open]);

  return (
    <header className={styles.header}>
      <div className={styles.row}>
        <Wordmark />
        <Navigation />
        <noscript>
          <nav className={styles.plain} aria-label="All sections">
            {sections.map(([label, href]) => (
              <a href={href} key={href}
                aria-current={path === href ? "page" : currentSection(path) === href ? "location" : undefined}>
                {label}
              </a>
            ))}
          </nav>
        </noscript>
        <div className={styles.actions}>
          {ready && !fallbackOpen ? (
            <>
              <ThemeToggle />
              <Dialog.Root open={open} onOpenChange={setOpen}>
                <Dialog.Trigger ref={trigger} className={`${styles.menuButton} pressable`} aria-label="Open menu">
                  <Menu size={22} aria-hidden />
                </Dialog.Trigger>
                <Dialog.Portal>
                  <Dialog.Overlay className={styles.overlay} />
                  <Dialog.Content
                    className={styles.drawer}
                    aria-describedby={undefined}
                    onFocusCapture={(event) => {
                      // Radix wraps focus with preventScroll on the last and first items.
                      if (event.currentTarget.scrollHeight > event.currentTarget.clientHeight) {
                        event.target.scrollIntoView({ block: "nearest" });
                      }
                    }}
                    onCloseAutoFocus={(event) => {
                      if (navigating.current) {
                        navigating.current = false;
                        event.preventDefault();
                        document.getElementById("main")?.focus({ preventScroll: true });
                      } else if (!trigger.current?.offsetWidth) {
                        event.preventDefault();
                        const nav = trigger.current?.closest("header")?.querySelector("nav");
                        (nav?.querySelector<HTMLAnchorElement>("a[aria-current]") ?? nav?.querySelector("a"))
                          ?.focus({ preventScroll: true });
                      }
                    }}
                  >
                    <div className={styles.drawerHead}>
                      <Dialog.Title>Menu</Dialog.Title>
                      <Dialog.Close className={`${styles.menuButton} pressable`} aria-label="Close menu">
                        <X size={22} aria-hidden />
                      </Dialog.Close>
                    </div>
                    <Navigation mobile close={() => {
                      navigating.current = true;
                      setOpen(false);
                    }} />
                  </Dialog.Content>
                </Dialog.Portal>
              </Dialog.Root>
            </>
          ) : (
            <details className={styles.fallback} onToggle={event => setFallbackOpen(event.currentTarget.open)}>
              <summary className={styles.menuButton} aria-label="Menu"><Menu size={22} aria-hidden /></summary>
              <Navigation mobile close={() => setFallbackOpen(false)} />
            </details>
          )}
        </div>
      </div>
    </header>
  );
}
