"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import { useTheme } from "next-themes";
import styles from "./photo-route.module.css";

const smallScreen = "(max-width: 34rem)";
const station = (theme: "light" | "dark", small: boolean) =>
  `/photos/display/${small ? "mobile/" : ""}${theme === "light" ? "station" : "dusk"}.webp`;
const sources = {
  "--day-photo": `url("${station("light", false)}")`,
  "--night-photo": `url("${station("dark", false)}")`,
  "--small-day": `url("${station("light", true)}")`,
  "--small-night": `url("${station("dark", true)}")`,
} as CSSProperties;

// Both SVG layouts are present in the document. Using the same picture
// sources in each means the browser requests just one size of each photo.
function MapPhoto({ name, ...box }: {
  name: "snow" | "train";
  x: number; y: number; width: number; height: number;
}) {
  return (
    <foreignObject {...box} className={styles.mapPhoto}>
      <picture>
        <source media={smallScreen} srcSet={`/photos/display/mobile/${name}.webp`} />
        <Image src={`/photos/display/${name}.webp`} alt="" unoptimized
          width={box.width} height={box.height} loading="eager"
          fetchPriority={name === "snow" ? "high" : "low"} />
      </picture>
    </foreignObject>
  );
}

// Each line also defines a clip boundary so the photos meet exactly at the rails.
// The two compositions preserve the landmarks when the screen gets narrow.
function Panorama({ phone = false }: { phone?: boolean }) {
  const id = phone ? "peak" : "range";
  const paint = (name: string) => `url(#${id}-${name})`;
  const width = phone ? 720 : 1440;
  const height = phone ? 530 : 660;
  const track = phone
    ? "M-12 514H275Q289 514 299 504L416 387Q419 376 433 376H453Q466 376 477 365L605 237Q616 226 631 226H732"
    : "M-12 642H606Q626 642 640 628L821 447Q833 435 850 435H901Q918 435 932 421L1123 230Q1135 218 1152 218H1452";
  const branch = phone
    ? "M135 514V489Q135 478 143 470L215 398Q226 387 241 387H300Q311 387 319 379L327 371Q336 362 349 362H408Q419 362 427 370L433 376"
    : "M283 642V606Q283 591 294 580L397 477Q409 465 425 465H514Q530 465 542 453L551 444Q560 435 575 435H850";
  const stops = phone ? [[135,514],[276,387],[433,376],[639,226]] : [[130,642],[283,642],[476,465],[588,642],[850,435],[1210,218]];
  const day = phone ? { x: -40, y: 318, width: 300, height: 225 } : { x: -38, y: 408, width: 480, height: 360 };
  const dusk = phone ? { x: -55, y: 306, width: 350, height: 210 } : { x: -40, y: 404, width: 516, height: 310 };
  const train = phone ? { x: 86, y: 333, width: 351, height: 198 } : { x: 252, y: 392, width: 600, height: 338 };
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={phone ? styles.phone : styles.wide}
      preserveAspectRatio="none" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id + "-ink"} x1="0%" x2="100%">
          <stop offset="12%" stopColor="#007ece" />
          <stop offset="58%" stopColor="#00989f" />
          <stop offset="90%" stopColor="#009761" />
        </linearGradient>
        <linearGradient id={id + "-sky"} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".3" stopColor="white" />
        </linearGradient>
        <linearGradient id={id + "-mist"} x1="0" x2="1" y1="0" y2={phone ? ".56" : ".21"}>
          <stop offset={phone ? ".26" : ".44"} stopColor="white" stopOpacity="0" />
          <stop offset={phone ? ".88" : ".78"} stopColor="white" />
        </linearGradient>
        <linearGradient id={id + "-rise"} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".13" stopColor="white" />
        </linearGradient>
        <linearGradient id={id + "-edge"}>
          <stop offset=".79" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <mask id={id + "-snow"}><rect width={width} height={height} fill={paint("sky")} /></mask>
        <mask id={id + "-fog"}><rect width={width} height={height} fill={paint("mist")} /></mask>
        <mask id={id + "-cityEdge"}><rect width={day.x + day.width} height={height} fill={paint("edge")} /></mask>
        <mask id={id + "-roof"}><rect {...day} fill={paint("rise")} /></mask>
        <mask id={id + "-twilight"}><rect {...dusk} fill={paint("rise")} /></mask>
        <clipPath id={id + "-city"}>
          <path d={track + "V-1H-12Z"} />
        </clipPath>
        <clipPath id={id + "-rail"}>
          <path d={branch + `H${width}V${height}H${phone ? 135 : 283}Z`} />
        </clipPath>
        <path id={id + "-branch"} d={branch} />
        <path id={id + "-track"} d={track} />
      </defs>
      <g mask={paint("snow")}>
        <g mask={paint("fog")}>
          <MapPhoto name="snow" x={phone ? 0 : 210} y={phone ? -40 : -142}
            width={phone ? 788 : 1250} height={phone ? 590 : 937} />
        </g>
      </g>
      <g clipPath={paint("city")}>
        <g mask={paint("cityEdge")}>
          <g className={styles.day} mask={paint("roof")}>
            <foreignObject {...day}><div className={styles.photo} /></foreignObject>
          </g>
          <g className={styles.night} mask={paint("twilight")}>
            <foreignObject {...dusk}><div className={styles.photo} /></foreignObject>
          </g>
        </g>
        <g clipPath={paint("rail")}><MapPhoto name="train" {...train} /></g>
      </g>
      <use href={"#" + id + "-branch"} stroke="white" strokeWidth="10" />
      <use className={styles.ink} href={"#" + id + "-branch"} stroke="#007ece" strokeWidth="5.5" />
      <use href={"#" + id + "-track"} stroke="white" strokeWidth="10" />
      <use className={styles.ink} href={"#" + id + "-track"} stroke={paint("ink")} strokeWidth="5.5" />
      {stops.map(([x, y], i) => (
        <g key={x}>
          <circle cx={x} cy={y} r={12} fill="white" />
          <circle cx={x} cy={y} r={8} strokeWidth={4}
            stroke={i === 0 ? "#007ece" : i < stops.length - 1 ? "#008eaa" : "#008d67"} />
        </g>
      ))}
    </svg>
  );
}

export function PhotoRoute() {
  const scene = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();

  // CSS selects the initial station before hydration. On a theme change,
  // keep it visible until the replacement is ready, even on a slow connection.
  useEffect(() => {
    const node = scene.current;
    if (!node || (resolvedTheme !== "light" && resolvedTheme !== "dark")) return;
    if (!node.dataset.station) node.dataset.station = resolvedTheme;
    if (node.dataset.station === resolvedTheme) return;
    const image = new window.Image();
    image.onload = () => { node.dataset.station = resolvedTheme; };
    image.src = station(resolvedTheme, window.matchMedia(smallScreen).matches);
    return () => { image.onload = null; };
  }, [resolvedTheme]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const track = scene.current?.querySelectorAll<SVGUseElement>(`.${styles.ink}`);
    if (!track?.length || reduce.matches || window.scrollY > 0) return;
    try {
      if (sessionStorage.getItem("home-route")) return;
      sessionStorage.setItem("home-route", "shown");
    } catch { return; }
    if (performance.now() > 1500 || !track[0].animate) return;
    const animations = Array.from(track, line => line.animate(
      [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
      { duration: 300, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    ));
    const finish = () => animations.forEach(a => a.finish());
    reduce.addEventListener("change", finish, { once: true });
    return () => {
      reduce.removeEventListener("change", finish);
      animations.forEach(a => a.cancel());
    };
  }, []);

  return (
    <div className={styles.scene} style={sources} ref={scene} aria-hidden="true">
      <Panorama />
      <Panorama phone />
    </div>
  );
}
