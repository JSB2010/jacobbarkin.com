import type { CSSProperties } from "react";
import Link from "next/link";
import { Bike, BusFront, CableCar, Footprints, TrainFront, TramFront, type LucideIcon } from "lucide-react";
import { stations } from "@/components/ride/stops";
import { route, type Mode } from "@/components/ride/trip";
import { pageMetadata } from "@/lib/page-metadata";
import { branchLines } from "../site-pages";
import { Postcard } from "./postcard";
import styles from "./sitemap.module.css";

export const metadata = pageMetadata("Sitemap", "Find Jacob Barkin’s writing, research, projects and advocacy work on one map of the whole site.", "/sitemap");

const rides: Partial<Record<Mode, LucideIcon>> = {
  commuter: TrainFront, train: TramFront, bike: Bike, run: Footprints, bus: BusFront, lift: CableCar,
};
const colors = ["#7189a0", "#e4572e", "#e09b1a", "#2f7de1", "#8a5bc0"];

// On a wide screen, stations and branches each split the map evenly. Track runs from one to the other.
const map = { width: 1224, height: 76, edge: 11 };
const tracks = branchLines.map(({ from }, index) => {
  const siblings = branchLines.filter(line => line.from === from), order = siblings.indexOf(branchLines[index]);
  const start = (stations.findIndex(({ path }) => path === from) + .5) / stations.length * map.width + (order - (siblings.length - 1) / 2) * 14;
  const end = index / branchLines.length * map.width + map.edge;
  // Tracks that leave the same station turn one below the other, so they never cross.
  const turn = 26 + order * 18, corner = Math.min(18, Math.abs(end - start) / 2) * Math.sign(end - start);
  const drop = Math.abs(corner);
  return `M${start} 0V${turn - drop}Q${start} ${turn} ${start + corner} ${turn}H${end - corner}Q${end} ${turn} ${end} ${turn + drop}V${map.height}`;
});

export default function SitemapPage() {
  return (
    <nav className={`wrap ${styles.directory}`} aria-labelledby="map-title">
      <h1 id="map-title" className="display">Sitemap</h1>
      <p className="lead">Every page is a stop on the same railway.</p>
      <div className={styles.container}>
        <ol className={styles.map}>
          {stations.flatMap(({ x, label, path }, index) => {
            const Ride = index ? rides[route(stations[index - 1].x, x)] : undefined, here = path === "/sitemap";
            return [
              <li key={path} className={styles.station}>
                {Ride && <span className={styles.ride} aria-hidden="true"><Ride size={17} /></span>}
                <Link href={path!} prefetch={false} aria-current={here ? "page" : undefined}>
                  <span>{label}{here && <small>You are here</small>}</span>
                  <Postcard x={x} />
                </Link>
              </li>,
              ...branchLines.map((line, order) => line.from === path && (
                <li key={line.heading} className={styles.branch} style={{ "--track": colors[order % colors.length] } as CSSProperties}>
                  <h2>{line.heading}</h2>
                  <ul>
                    {line.links.map(link => (
                      <li key={link.href}><Link href={link.href} prefetch={false}>{link.title}</Link></li>
                    ))}
                  </ul>
                </li>
              )),
            ];
          })}
          <li className={styles.tracks} aria-hidden="true">
            <svg viewBox={`0 0 ${map.width} ${map.height}`} fill="none" strokeWidth="8">
              {tracks.map((path, index) => <path key={path} d={path} stroke={colors[index % colors.length]} vectorEffect="non-scaling-stroke" />)}
            </svg>
          </li>
        </ol>
      </div>
    </nav>
  );
}
