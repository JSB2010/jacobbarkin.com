import type { CSSProperties } from "react";
import Link from "next/link";
import { Bike, BusFront, CableCar, ChevronRight, Footprints, TrainFront, TramFront, type LucideIcon } from "lucide-react";
import { stations } from "@/components/ride/stops";
import { route, type Mode } from "@/components/ride/trip";
import { pageMetadata } from "@/lib/page-metadata";
import { branchLines } from "../site-pages";
import { Postcard } from "./postcard";
import styles from "./sitemap.module.css";

export const metadata = pageMetadata("Sitemap", "Find my writing, software, community work and advocacy on a map of jacobbarkin.com.", "/sitemap");

const rides: Partial<Record<Mode, LucideIcon>> = {
  commuter: TrainFront, train: TramFront, bike: Bike, run: Footprints, bus: BusFront, lift: CableCar,
};

// Each column takes one or two station widths. My Work forks into two tracks on
// wide screens, but the reading order stays the same on the vertical map.
const colors = ["#7189a0", "#df622f", "#cd8e12", "#237bc8", "#754fbb", "#06927b", "#bb4b82", "#64748b"];
const branches = branchLines.map((line, index) => ({ ...line, color: colors[index % colors.length] }));
const work = branches.filter(line => line.from === "/my-work");
const columns = [
  { start: 1, color: "#7189a0", lines: branches.filter(line => line.from === "/sitemap") },
  { start: 2, color: "#df622f", lines: branches.filter(line => line.from === "/writing") },
  { start: 4, color: "#237bc8", lines: work.slice(0, 2) },
  { start: 6, color: "#237bc8", lines: work.slice(2) },
].filter(column => column.lines.length);

// One hundred drawing units per station. The second junction sits lower so
// the track from My Work can pass under Writing without crossing it.
const mapWidth = stations.length * 100;
function Junctions() {
  return (
    <li className={styles.tracks} aria-hidden="true">
      <svg viewBox={`0 0 ${mapWidth} 50`} fill="none" strokeWidth="6">
        {columns.map(({ start, color, lines }) => {
          const from = lines[0].from;
          const x = (stations.findIndex(station => station.path === from) + .5) * 100;
          const end = (start - 1) * 100 + 7;
          const turn = from === "/my-work" ? 33 : 15;
          const r = 11 * Math.sign(end - x);
          return <path key={start} stroke={color} vectorEffect="non-scaling-stroke"
            d={`M${x} 0V${turn - 11}Q${x} ${turn} ${x + r} ${turn}H${end - r}Q${end} ${turn} ${end} ${turn + 11}V50`} />;
        })}
      </svg>
    </li>
  );
}

export default function SitemapPage() {
  return (
    <nav className={`wrap ${styles.directory}`} aria-labelledby="map-title">
      <h1 id="map-title" className="display">Sitemap</h1>
      <p className="lead">The main line connects the sections of my site. Follow a branch to find an individual story.</p>
      <div className={styles.container}>
        <ol className={styles.map} role="list">
          {stations.map(({ x, label, path }, index) => {
            const Ride = index ? rides[route(stations[index - 1].x, x)] : undefined;
            const here = path === "/sitemap";
            return (
              <li key={path} className={styles.station}>
                <div className={styles.platform}>
                  {Ride && <span className={styles.ride} aria-hidden="true"><Ride size={17} /></span>}
                  <Link href={path!} prefetch={false} aria-current={here ? "page" : undefined}>
                    <span>{label}{here && <small>You are here</small>}</span>
                    <Postcard x={x} />
                  </Link>
                </div>
                {columns.filter(column => column.lines[0].from === path).map(({ start, color, lines }) => (
                  <div key={start} className={styles.column} style={{ "--start": start, "--trunk": color } as CSSProperties}>
                    {lines.map(line => (
                      <section key={line.heading} className={styles.branch} style={{ "--track": line.color } as CSSProperties}>
                        <h2>{line.href ? (
                          <Link href={line.href} prefetch={false}>{line.heading}<ChevronRight size={18} aria-hidden="true" /></Link>
                        ) : line.heading}</h2>
                        <ul role="list">
                          {line.links.map(link => (
                            <li key={link.href}><Link href={link.href} prefetch={false}>{link.title}</Link></li>
                          ))}
                        </ul>
                      </section>
                    ))}
                  </div>
                ))}
              </li>
            );
          })}
          <Junctions />
        </ol>
      </div>
    </nav>
  );
}
