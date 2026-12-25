import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import { groups } from "../site-pages";
import styles from "./sitemap.module.css";

export const metadata = pageMetadata("Sitemap", "Browse Jacob Barkin’s writing, research, projects, advocacy work and website tools in one place.", "/sitemap");

export default function SitemapPage() {
  return (
    <nav className={`wrap ${styles.directory}`} aria-labelledby="map-title">
      <h1 id="map-title" className="display">Sitemap</h1>
      <div className={styles.groups}>
        {groups.map(({ heading, links }) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <ul>
              {links.map(({ href, title }) => (
                <li key={href}>
                  <Link href={href} prefetch={false} aria-current={href === "/sitemap" ? "page" : undefined}>{title}</Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </nav>
  );
}
