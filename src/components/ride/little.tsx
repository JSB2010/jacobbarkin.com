"use client";

import { useEffect, useRef, type RefObject } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import type { Ctx } from "./draw";
import { menu } from "./line";
import type { Small } from "./small";
import { nextStop, stopFor } from "./stops";

type Kit = typeof import("./small");
type Paint = (c: Ctx, width: number, kit: Kit, dark: boolean) => void;

/** Keeps a small canvas sharp and up to date. Our feet are 1px above its bottom edge. Returns a way to draw it again. */
function useSmall(canvas: RefObject<HTMLCanvasElement | null>, paint: RefObject<Paint>) {
  const { resolvedTheme } = useTheme();
  const again = useRef(() => {});
  useEffect(() => {
    const node = canvas.current, c = node?.getContext("2d");
    if (!node || !c) return;
    let kit: Kit | undefined;
    const draw = again.current = () => {
      const { clientWidth: width, clientHeight: height } = node;
      if (!kit || !width) return; // Not shown at this size.
      const density = Math.min(devicePixelRatio || 1, 2), wide = Math.round(width * density), tall = Math.round(height * density);
      if (node.width !== wide || node.height !== tall) Object.assign(node, { width: wide, height: tall });
      c.setTransform(density, 0, 0, density, 0, (height - 1) * density);
      c.clearRect(0, -height, width, height + 1);
      paint.current(c, width, kit, resolvedTheme === "dark");
    };
    // The scene needs most of this code anyway, so the menu waits for it too.
    const resize = new ResizeObserver(entries => {
      if (kit || !entries[0].contentRect.width) return draw();
      void import("./small").then(loaded => { kit = loaded; draw(); });
    });
    resize.observe(node);
    return () => {
      resize.disconnect();
      again.current = () => {};
    };
  }, [canvas, paint, resolvedTheme]);
  return again;
}
const standing: Small = { mode: null, kit: "fleece", time: 8, gone: 0, gait: 0, pace: 0, dark: false };

/** Hagen and me under the menu, making the same trip as the one up on the stage. */
export function Marker({ className, at }: { className: string; at: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const paint = useRef<Paint>(() => {});
  const again = useSmall(canvas, paint);
  useEffect(() => {
    paint.current = (c, width, { fromTrip, small }, dark) => {
      const { trip, at: now, riding } = menu.last ?? { at, riding: false, trip: null };
      if (now < 0) return;
      c.translate((now + .5) * width / 6, 0);
      small(c, trip ? fromTrip(trip, riding, dark) : { ...standing, dark });
    };
    menu.draw = () => again.current();
    again.current();
    return () => { menu.draw = undefined; };
  }, [again, at]);
  return <canvas ref={canvas} className={className} data-parked={at < 0 ? "" : undefined} aria-hidden="true" />;
}

const pair: Paint = (c, width, { small }, dark) => {
  c.translate(width / 2, 0);
  c.scale(1.45, 1.45);
  small(c, { ...standing, dark });
};
/** Both of us, standing beside the page you're on. */
export function Pair() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useSmall(canvas, useRef(pair));
  return <canvas ref={canvas} aria-hidden="true" />;
}

/** On small screens we cross the header as the page is read, on whatever we'd take to the next one. */
export function Reading({ className }: { className: string }) {
  const stop = stopFor(usePathname() ?? "/");
  const line = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const paint = useRef<Paint>(() => {});
  const again = useSmall(canvas, paint);
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let top = scrollY, gone = 0, gait = 0, pace = 0, left = false, raf = 0;
    paint.current = (c, width, { between, kitOf, small }, dark) => {
      const mode = stop && between(stop, nextStop(stop));
      if (!mode) return;
      c.translate(width / 2, 0);
      small(c, { mode, kit: kitOf[mode], time: 8 + gone / 300, gone, gait, pace, left, dark });
    };
    // Our legs only move while the page does.
    const frame = () => {
      const by = scrollY - top;
      top = scrollY;
      if (Math.abs(by) > .5) left = by < 0;
      if (calm.matches) pace = 0;
      else {
        gone += by;
        gait += Math.min(Math.abs(by) * .05, .26);
        pace += (Math.min(Math.abs(by) / 6, 1) - pace) * .2;
      }
      again.current();
      raf = by || pace > .02 ? requestAnimationFrame(frame) : 0;
    };
    const read = () => {
      const room = document.documentElement.scrollHeight - innerHeight;
      line.current?.style.setProperty("--read", String(room > 0 ? Math.min(Math.max(scrollY / room, 0), 1) : 0));
      if (canvas.current?.clientWidth) raf ||= requestAnimationFrame(frame);
    };
    read();
    // The page also gets longer or shorter without scrolling.
    const observer = new ResizeObserver(read);
    observer.observe(document.body);
    addEventListener("scroll", read, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      removeEventListener("scroll", read);
    };
  }, [again, stop]);
  return <div ref={line} className={className} aria-hidden="true"><span><canvas ref={canvas} /></span></div>;
}
