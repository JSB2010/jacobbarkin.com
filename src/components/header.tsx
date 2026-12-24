"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { useHydrated } from "@/hooks/use-hydrated";
import { Cab } from "./ride/cab";
import { useRide } from "./ride/line";
import { mainLine, sectionOf, stopFor } from "./ride/stops";
import Wordmark from "./wordmark";
import styles from "./navigation.module.css";

function currentSection(path: string) {
  const stop = stopFor(path);
  return stop && mainLine.indexOf(sectionOf(stop));
}

function Navigation({ mobile, close }: { mobile?: boolean; close?: () => void }) {
  const path = usePathname() ?? "/";
  const current = currentSection(path);
  // The train sets off as soon as a link is clicked.
  const { bound } = useRide();
  const at = bound ? mainLine.indexOf(sectionOf(bound)) : current ?? -1;
  return (
    <nav aria-label="Main" className={mobile ? styles.mobileLinks : styles.links}>
      {mainLine.map(({ label, path: href }, index) => (
        <Link key={href} href={href!} prefetch={href === "/" ? false : null} onNavigate={close}
          aria-current={path === href ? "page" : current === index ? "location" : undefined}>
          {label}
          {mobile && current === index && <Cab />}
        </Link>
      ))}
      {!mobile && (
        <span className={styles.marker} data-parked={at < 0 ? "" : undefined} style={{ "--at": Math.max(at, 0) } as CSSProperties}><Cab /></span>
      )}
    </nav>
  );
}

/** On small screens the train rides along the header as the page is read. */
function Reading() {
  const line = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const read = () => {
      const room = document.documentElement.scrollHeight - innerHeight;
      line.current?.style.setProperty("--read", String(room > 0 ? Math.min(Math.max(scrollY / room, 0), 1) : 0));
    };
    read();
    // The page also gets longer or shorter without scrolling.
    const observer = new ResizeObserver(read);
    observer.observe(document.body);
    addEventListener("scroll", read, { passive: true });
    return () => {
      observer.disconnect();
      removeEventListener("scroll", read);
    };
  }, []);
  return <div ref={line} className={styles.reading} aria-hidden="true"><span><Cab /></span></div>;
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
            {mainLine.map(({ label, path: href }, index) => (
              <a href={href} key={href}
                aria-current={path === href ? "page" : currentSection(path) === index ? "location" : undefined}>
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
      <Reading />
    </header>
  );
}
