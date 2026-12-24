"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { ArrowRight } from "lucide-react";
import { clamp } from "./draw";
import { useRide } from "./line";
import { nextStop, stopFor, type Stop } from "./stops";
import styles from "./ride.module.css";

/** Every page ends at dusk, with a train pulling in for the next one. */
export function NextStop() {
  const stop = stopFor(usePathname() ?? "/");
  const next = stop && nextStop(stop);
  return next && <Departure key={next.x} next={next} />;
}

function Departure({ next }: { next: Stop }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const name = useRef<HTMLSpanElement>(null);
  const { resolvedTheme } = useTheme();
  const { playing } = useRide();
  const view = useRef({ time: 0, arrival: 0 });

  useEffect(() => {
    const node = canvas.current, label = name.current, c = node?.getContext("2d");
    if (!node || !label || !c) return;
    const dark = resolvedTheme === "dark", { fontFamily } = getComputedStyle(document.body);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, then = 0, scene: typeof import("./scenery") | undefined, shown = false, asked = false;
    let disposed = false;
    const paint = () => {
      if (disposed || !scene || !node.height) return;
      const words = label.offsetHeight, zoom = scene.zoom(node.clientWidth, node.clientHeight - words);
      const width = node.clientWidth / zoom, height = node.clientHeight / zoom, head = height - scene.sceneHeight, scale = node.width / width;
      const { time, arrival } = view.current, left = still ? 0 : (1 - clamp(arrival / 2)) ** 3;
      c.setTransform(scale, 0, 0, scale, 0, head * scale);
      c.clearRect(0, -head, width, height);
      scene.draw(c, {
        width, anchor: width * (node.clientWidth < 700 ? .5 : .68), x: next.x, train: next.x - left * (width * .7 + 260),
        time: time + 4, intro: 1, doors: still ? 1 : clamp((arrival - 2.1) * 2), forward: true, dark: true,
        on: { writing: next.branch === "writing" ? 1 : 0, projects: next.branch === "projects" ? 1 : 0 },
        head, floor: words / zoom - head, page: dark ? "#0c1520" : "#ffffff", font: fontFamily,
      });
    };
    const frame = (now: number) => {
      if (disposed) return;
      const dt = clamp((now - then) / 1000, 0, .05);
      then = now;
      if (playing) view.current.time += dt;
      view.current.arrival += dt;
      paint();
      raf = playing || view.current.arrival < 2.8 ? requestAnimationFrame(frame) : 0;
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
    // Get the scene ready just before it's needed, then hold the train until it can be seen.
    const visible = new IntersectionObserver(entries => {
      if (disposed) return;
      const { isIntersecting, intersectionRatio } = entries[entries.length - 1];
      shown = isIntersecting && intersectionRatio > .3;
      if (isIntersecting && !asked) {
        asked = true;
        void import("./scenery").then(loaded => {
          if (disposed) return;
          scene = loaded;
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
  }, [next, resolvedTheme, playing]);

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
