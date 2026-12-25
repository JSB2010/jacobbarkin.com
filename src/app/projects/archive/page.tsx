import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { pageMetadata } from "@/lib/page-metadata";
import { archive } from "./archive";
import styles from "../index.module.css";
import project from "../project.module.css";

const lead = "Hardware I taught new tricks, a home server and the story of this site.";

export const metadata = pageMetadata(
  "Project archive",
  "Past projects by Jacob Barkin: Mac OS X on an Apple TV, OpenCore on a 2010 MacBook Pro, a Raspberry Pi home server and three versions of this site.",
  "/projects/archive",
);

export default function ArchivePage() {
  return (
    <div className="wrap py-12 md:py-20">
      <header className="grid gap-3">
        <nav className={project.path} aria-label="Breadcrumb">
          <Link href="/projects">Projects</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Archive</span>
        </nav>
        <h1 className="display">Project archive</h1>
        <p className="lead text-pretty">{lead}</p>
      </header>
      <ul className={styles.archive}>
        {archive.map(({ slug, icon: Icon, title, description }) => (
          <li key={slug} className={styles.card}>
            <div className={styles.copy}>
              <Icon size={28} aria-hidden />
              <h2>{title}</h2>
              <p>{description}</p>
              <div className={styles.actions}>
                <Link href={`/projects/archive/${slug}`} className="text-link">
                  Read more<span className="sr-only"> about {title}</span> <ArrowRight size={18} aria-hidden />
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
