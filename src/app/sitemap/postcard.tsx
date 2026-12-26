"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

const land = 760; // Units of the scene from side to side, enough for a whole landmark.
const rails = 514; // Crop just above the track. The map draws its own.

/** The scenery at a stop, without Hagen and me. We're already up at the airport. */
export function Postcard({ x }: { x: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const node = canvas.current, c = node?.getContext("2d");
    if (!node || !c) return;
    const dark = resolvedTheme === "dark", { fontFamily } = getComputedStyle(document.body);
    let scenery: typeof import("@/components/ride/scenery") | undefined;
    const paint = () => {
      const { clientWidth: width, clientHeight: height } = node;
      if (!scenery || !width) return;
      const density = Math.min(devicePixelRatio || 1, 2), scale = width * density / land, head = height * land / width - rails;
      node.width = Math.round(width * density);
      node.height = Math.round(height * density);
      c.setTransform(scale, 0, 0, scale, 0, head * scale);
      scenery.draw(c, {
        width: land, anchor: land / 2, x, time: 8, intro: 1, on: { writing: 0, "my-work": 0 }, dark,
        head, floor: -land, page: dark ? "#0c1520" : "#ffffff", font: fontFamily,
      }, () => {});
    };
    const resize = new ResizeObserver(paint);
    resize.observe(node);
    void import("@/components/ride/scenery").then(loaded => { scenery = loaded; paint(); });
    return () => {
      scenery = undefined;
      resize.disconnect();
    };
  }, [x, resolvedTheme]);

  return <canvas ref={canvas} aria-hidden="true" />;
}
