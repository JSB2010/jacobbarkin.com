"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { ArrowRight, Pause, Play } from "lucide-react";
import type { Conductor } from "./conductor";
import { useRide } from "./line";
import { about, home, stations, stopFor, type Stop } from "./stops";
import styles from "./ride.module.css";

// Everything that moves between two pages moves together.
const shift = { duration: 640, easing: "cubic-bezier(0.5, 0, 0.15, 1)" };
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The line above every page. It stays mounted, so Hagen and I can travel between them. */
export function Stage() {
  const stop = stopFor(usePathname() ?? "/");
  return stop && <Scene stop={stop} />;
}

function Scene({ stop }: { stop: Stop }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const clouds = useRef<HTMLDivElement>(null);
  const dusk = useRef<HTMLDivElement>(null);
  const sign = useRef<HTMLDivElement>(null);
  const conductor = useRef<Conductor | null>(null);
  const here = useRef(stop);
  const [named, setNamed] = useState<{ stop?: Stop; shown: boolean }>({ shown: false });
  const { resolvedTheme } = useTheme();
  const router = useRouter();
  const { playing, bound, look, dragging, roomy } = useRide();
  // The page before this one, while its title and caption leave.
  const [pages, setPages] = useState<{ now: Stop; was?: Stop }>({ now: stop });
  if (pages.now !== stop) setPages({ now: stop, was: pages.now });
  const { was } = pages;
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let gone = false;
    void import("./conductor").then(({ conduct }) => {
      // Phones refuse new canvases when they're short of memory. The page works without the scene.
      if (gone || !canvas.current?.getContext("2d") || !clouds.current || !dusk.current || !sign.current) return;
      conductor.current = conduct({
        canvas: canvas.current, clouds: clouds.current, dusk: dusk.current, sign: sign.current,
        stop: here.current,
        // Keep the last name on the sign while it fades.
        point: next => setNamed(({ stop }) => ({ stop: next ?? stop, shown: !!next })),
        board(to) {
          conductor.current?.depart(stopFor(to.path!.split("#")[0])!);
          router.push(to.path!);
        },
      });
    });
    // Leave as soon as a link is clicked, while the next page is still loading.
    const click = (event: MouseEvent) => {
      const link = event.target instanceof Element && event.target.closest("a");
      if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (link.target || link.hasAttribute("download") || link.origin !== location.origin) return;
      const to = stopFor(link.pathname);
      if (to && (link.pathname !== location.pathname || !link.hash || sign.current?.contains(link))) {
        conductor.current?.depart(to);
      }
    };
    document.addEventListener("click", click, true);
    return () => {
      gone = true;
      document.removeEventListener("click", click, true);
      conductor.current?.stop();
      conductor.current = null;
    };
  }, [router]);

  useLayoutEffect(() => {
    if (here.current === stop) return;
    here.current = stop;
    conductor.current?.arrive(stop);
    // Leaving from further down a page, or going back to a place further down one, the scene
    // is out of sight. Finish before the first paint, so it doesn't push the text around.
    const far = () => scrollY > innerHeight / 2, left = far();
    const frame = requestAnimationFrame(() => {
      if (!left && !far()) return;
      const top = scrollY;
      // Next can align a section link before the scene has changed height.
      // Keep that heading aligned, but preserve a restored history position.
      const target = location.hash ? document.getElementById(location.hash.slice(1)) : null;
      const aligned = target && Math.abs(target.getBoundingClientRect().top -
        parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)) < 2;
      stage.current?.getAnimations({ subtree: true }).forEach(animation => animation.finish());
      conductor.current?.cut();
      if (aligned) target.scrollIntoView({ behavior: "instant" });
      else scrollTo({ top, behavior: "instant" }); // Browsers scroll along with content that moves.
    });
    return () => cancelAnimationFrame(frame);
  }, [stop]);

  useEffect(() => {
    if (resolvedTheme) conductor.current?.light(resolvedTheme === "dark");
  }, [resolvedTheme]);

  const atHome = stop === home;
  return (
    <div ref={stage} className={styles.stage} data-size={atHome ? "home" : roomy ? "roomy" : stop.title ? "section" : "local"}
      data-away={!atHome && (look || dragging) ? "" : undefined} data-moved={was ? "" : undefined}>
      <div className={styles.scene}>
        <div className={styles.sky} aria-hidden="true">
          <div ref={dusk} className={styles.dusk} />
        </div>
        {was && was.x !== stop.x && <p key={`was ${was.x}`} className={`wrap ${was === home ? styles.name : styles.title} ${styles.gone}`} aria-hidden="true"><Title stop={was} /></p>}
        {(atHome || stop.title) && <h1 key={stop.x} className={`wrap ${atHome ? styles.name : styles.title}`}><Title stop={stop} /></h1>}
        {/* After the title, so the clouds drift by underneath it. */}
        <div ref={clouds} className={styles.clouds} aria-hidden="true" />
        <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
        {/* A keyboard equivalent for the one destination outside the menu. */}
        {atHome && <Link className={styles.mapShortcut} href="/sitemap" prefetch={false}>Sitemap</Link>}
        {/* A shortcut for pointers. */}
        <div ref={sign} className={styles.sign} data-shown={named.shown ? "" : undefined} aria-hidden="true">
          {named.stop && <Link key={named.stop.x} href={named.stop.path!} prefetch={false} tabIndex={-1}>{named.stop.label} <ArrowRight size={18} /></Link>}
        </div>
        {/* Nothing to pause until we're here. */}
        <div className={`wrap ${styles.controls}`} data-ready={bound ? "" : undefined}>
          <button type="button" onClick={() => conductor.current?.play(!playing)}
            aria-label={playing ? "Pause the animation" : "Play the animation"}>
            {playing ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />}
          </button>
        </div>
      </div>
      {(atHome || was === home) && <Platform key={String(atHome)} conductor={conductor} open={atHome} moved={!!was} />}
    </div>
  );
}

const Title = ({ stop }: { stop: Stop }) => stop === home ? <>Hi, I’m <span>Jacob Barkin.</span></> : stop.title;

/** One thing to read at a time, and one button that always goes to the same place we do. */
function Platform({ conductor, open, moved }: { conductor: RefObject<Conductor | null>; open: boolean; moved: boolean }) {
  const platform = useRef<HTMLDivElement>(null);
  const { told: latest } = useRide(), told = latest ?? home, to = told === home ? about : told;
  // Moving the pointer off a focused link must not let its destination change.
  const attention = useRef({ pointer: false, focus: false });
  const hold = (kind: keyof typeof attention.current, on: boolean) => () => {
    attention.current[kind] = on;
    conductor.current?.hold(attention.current.focus || attention.current.pointer);
  };
  const still = { onPointerEnter: hold("pointer", true), onPointerLeave: hold("pointer", false) };

  // Opens and closes along with the scene above it, so the page below never jumps.
  useLayoutEffect(() => {
    const node = platform.current!;
    if (!moved || calm()) return;
    const shut = { height: 0, opacity: 0 }, wide = { height: `${node.scrollHeight}px`, opacity: 1 };
    const animation = node.animate(open ? [shut, wide] : [wide, shut], shift);
    return () => animation.cancel();
  }, [open, moved]);

  return (
    <div ref={platform} className={styles.platform} inert={!open}>
      <div className="wrap">
        <div className={styles.captions}>
          {stations.map(stop => (
            <p key={stop.x} {...still} data-told={stop === told ? "" : undefined} data-gone={stop.x < told.x ? "" : undefined}>{stop.text}</p>
          ))}
        </div>
        <Link href={to.path!} className="cta" {...still} onFocus={hold("focus", true)} onBlur={hold("focus", false)}>
          <span key={to.x} data-changed={latest ? "" : undefined}>{to === about ? "About me" : to.label}</span> <ArrowRight size={20} aria-hidden />
        </Link>
      </div>
    </div>
  );
}

/** Brings each page in from the direction we're heading. */
export function Page({ children }: { children: ReactNode }) {
  const path = usePathname() ?? "/";
  const page = useRef<HTMLDivElement>(null);
  const from = useRef(path);
  const returning = useRef(false);

  useEffect(() => {
    const back = () => { returning.current = true; };
    addEventListener("popstate", back);
    return () => removeEventListener("popstate", back);
  }, []);

  useLayoutEffect(() => {
    if (from.current === path) return;
    const ahead = (stopFor(path)?.x ?? 0) >= (stopFor(from.current)?.x ?? 0);
    from.current = path;
    // Next scrolls to the page's own content, which would skip the scene above it.
    if (!returning.current && !location.hash) scrollTo({ top: 0, behavior: "instant" });
    returning.current = false;
    if (calm()) return;
    page.current?.animate([{ opacity: 0, transform: `translateX(${ahead ? 3 : -3}rem)` }, { opacity: 1, transform: "none" }], shift);
  }, [path]);

  return <div ref={page} className={styles.page}>{children}</div>;
}
