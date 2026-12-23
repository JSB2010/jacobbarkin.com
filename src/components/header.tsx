"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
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
  const drawer = useRef<HTMLDialogElement>(null);
  const navigating = useRef(false);

  useEffect(() => {
    const pointer = () => document.documentElement.setAttribute("data-pointer", "");
    const instant = () => document.documentElement.removeAttribute("data-pointer");
    const dismiss = () => { instant(); drawer.current?.close(); };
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
      if (!button.offsetWidth) drawer.current?.close();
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
          {ready && !fallbackOpen && typeof HTMLDialogElement !== "undefined" ? (
            <>
              <ThemeToggle />
              <button type="button" ref={trigger} className={`${styles.menuButton} pressable`} aria-label="Open menu"
                aria-haspopup="dialog" aria-controls="mobile-menu" aria-expanded={open}
                onClick={() => {
                  drawer.current?.showModal();
                  setOpen(true);
                }}>
                <Menu size={22} aria-hidden />
              </button>
              <dialog id="mobile-menu" ref={drawer} className={styles.drawer} aria-labelledby="menu-title"
                onKeyDown={event => {
                  // Keep Tab inside the drawer even in browsers that send it to the address bar.
                  if (event.key !== "Tab") return;
                  const controls = event.currentTarget.querySelectorAll<HTMLElement>("button, a[href]");
                  const first = controls[0], last = controls[controls.length - 1];
                  if (event.target === (event.shiftKey ? first : last)) {
                    event.preventDefault();
                    (event.shiftKey ? last : first).focus();
                  }
                }}
                onClick={event => {
                  const dialog = event.currentTarget;
                  if (event.target === dialog && event.clientX < dialog.getBoundingClientRect().left) dialog.close();
                }}
                onClose={() => {
                  setOpen(false);
                  if (navigating.current) {
                    navigating.current = false;
                    document.getElementById("main")?.focus({ preventScroll: true });
                  } else if (!trigger.current?.offsetWidth) {
                    const nav = trigger.current?.closest("header")?.querySelector("nav");
                    (nav?.querySelector<HTMLAnchorElement>("a[aria-current]") ?? nav?.querySelector("a"))
                      ?.focus({ preventScroll: true });
                  } else {
                    trigger.current.focus({ preventScroll: true });
                  }
                }}>
                <div className={styles.drawerHead}>
                  <h2 id="menu-title">Menu</h2>
                  <button type="button" className={`${styles.menuButton} pressable`} aria-label="Close menu"
                    onClick={() => drawer.current?.close()}>
                    <X size={22} aria-hidden />
                  </button>
                </div>
                <Navigation mobile close={() => {
                  navigating.current = true;
                  drawer.current?.close();
                }} />
              </dialog>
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
