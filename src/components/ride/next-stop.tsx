"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { ArrowRight } from "lucide-react";
import { clamp } from "./draw";
import { useRide } from "./line";
import { nextStop, stopFor, type Stop } from "./stops";
import type { Trip } from "./trip";
import styles from "./ride.module.css";

/** Every page ends at dusk, as we pull in to the next one. */
export function NextStop() {
  const stop = stopFor(usePathname() ?? "/");
  const next = stop && nextStop(stop);
  return next && <Arrival key={stop.x + "–" + next.x} from={stop} next={next} />;
}

function Arrival({ from, next }: { from: Stop; next: Stop }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const name = useRef<HTMLSpanElement>(null);
  const { resolvedTheme } = useTheme();
  const { playing } = useRide();
  const ride = useRef<Trip | null>(null);

  useEffect(() => {
    const node = canvas.current, label = name.current, c = node?.getContext("2d");
    if (!node || !label || !c) return;
    const dark = resolvedTheme === "dark", { fontFamily } = getComputedStyle(document.body);
    // Opened while paused or with reduced motion, we're already there. Paused on the way, we wait where we are.
    const still = !playing || matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, then = 0, shown = false, asked = false;
    let scene: typeof import("./scenery") | undefined, crew: typeof import("./travelers") | undefined, trips: typeof import("./trip") | undefined;
    let disposed = false;
    const paint = () => {
      if (disposed || !scene || !crew || !trips || !node.height) return;
      const words = label.offsetHeight;
      // From a branch line, the landmarks behind us stand on higher ground.
      const zoom = scene.zoom(node.clientWidth, node.clientHeight - words - (next.branch ? 24 : 0));
      const width = node.clientWidth / zoom, height = node.clientHeight / zoom, head = height - scene.sceneHeight, scale = node.width / width;
      const arriving = () => trips!.arriving(next.x, next.x > from.x ? 900 : -900, trips!.route(from.x, next.x, from.branch ?? next.branch));
      const trip = ride.current ??= still ? trips.settle(arriving(), next.x) : arriving();
      const view = {
        width, anchor: width * (node.clientWidth < 700 ? .5 : .68), x: trip.x, time: trip.t, intro: 1, dark: true,
        on: { writing: next.branch === "writing" ? 1 : 0, projects: next.branch === "projects" ? 1 : 0 },
        head, floor: words / zoom - head, page: dark ? "#0c1520" : "#ffffff", font: fontFamily,
      };
      trip.sight = view.anchor;
      c.setTransform(scale, 0, 0, scale, 0, head * scale);
      c.clearRect(0, -head, width, height);
      scene.draw(c, view, back => crew!.travelers(c, view, trip, back));
    };
    const frame = (now: number) => {
      if (disposed) return;
      if (ride.current) trips!.step(ride.current, clamp((now - then) / 1000, 0, .05));
      then = now;
      paint();
      raf = requestAnimationFrame(frame);
    };
    const run = () => {
      if (disposed || raf || !shown || !scene || still) return;
      then = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const resize = new ResizeObserver(() => {
      if (disposed) return;
      const density = Math.min(devicePixelRatio || 1, 2);
      node.width = Math.round(node.clientWidth * density);
      node.height = Math.round(node.clientHeight * density);
      paint();
    });
    resize.observe(node);
    // Get the scene ready just before it's needed, then wait to pull in until we can be seen.
    const visible = new IntersectionObserver(entries => {
      if (disposed) return;
      const { isIntersecting, intersectionRatio } = entries[entries.length - 1];
      shown = isIntersecting && intersectionRatio > .3;
      if (isIntersecting && !asked) {
        asked = true;
        void Promise.all([import("./scenery"), import("./travelers"), import("./trip")]).then(loaded => {
          if (disposed) return;
          [scene, crew, trips] = loaded;
          paint();
          run();
        });
      }
      if (shown) run();
      else { cancelAnimationFrame(raf); raf = 0; }
    }, { rootMargin: "120px 0px", threshold: [0, .35] });
    visible.observe(node);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      resize.disconnect();
      visible.disconnect();
    };
  }, [from, next, resolvedTheme, playing]);

  return (
    <nav aria-label="Next stop" className={styles.next}>
      <Link href={next.path!}>
        <canvas ref={canvas} aria-hidden="true" />
        <span ref={name} className={`wrap ${styles.departure}`}>
          <span>Next stop</span>
          <strong>{next.label} <ArrowRight aria-hidden /></strong>
        </span>
      </Link>
    </nav>
  );
}
