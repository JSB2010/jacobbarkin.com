import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { projects, type ProjectSlug } from "./projects";
import styles from "./project.module.css";

type ProjectFrameProps = {
  slug: ProjectSlug;
  className: string;
  children: ReactNode;
};

export function ProjectFrame({ slug, className, children }: ProjectFrameProps) {
  const index = projects.findIndex((project) => project.slug === slug);
  const next = projects[(index + 1) % projects.length];
  return (
    <>
      <article className={`${styles.story} ${className}`}>
        <div className={`wrap ${styles.top}`}>
          <nav className={styles.path} aria-label="Breadcrumb">
            <Link href="/projects">Projects</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{projects[index].title}</span>
          </nav>
          <a className="text-link" href={projects[index].website} target="_blank" rel="noopener noreferrer">
            Visit live site <ArrowUpRight size={18} aria-hidden />
            <span className="sr-only"> for {projects[index].title} (opens in a new tab)</span>
          </a>
        </div>
        {children}
      </article>
      <nav className={styles.next} aria-label="Explore projects">
        <svg aria-hidden="true" viewBox="0 0 1280 36" fill="none" strokeLinecap="round">
          <defs>
            <linearGradient id="project-finish">
              <stop stopColor="#0095ef" offset=".28" />
              <stop stopColor="#00ad7c" offset=".5" />
            </linearGradient>
            <path id="project-finish-track" d="M-800 26H231C253 26 252 5 274 5H323C345 5 344 26 366 26H882C904 26 903 5 925 5H1099C1121 5 1120 26 1142 26H2080" />
          </defs>
          <use href="#project-finish-track" stroke="var(--background)" strokeWidth="8" />
          <use href="#project-finish-track" stroke="url(#project-finish)" strokeWidth="3" />
          <g fill="var(--background)" strokeWidth="3">
            <circle cx="299" cy="5" r="5" stroke="#0095ef" />
            <circle cx="1017" cy="5" r="5" stroke="#00ad7c" />
          </g>
        </svg>
        <div className={`wrap ${styles.navLinks}`}>
          <Link href="/projects" className="text-link">All projects <ArrowRight size={19} aria-hidden="true" /></Link>
          <Link href={`/projects/${next.slug}`} className="text-link">
            {next.title} <ArrowRight size={19} aria-hidden="true" />
          </Link>
        </div>
      </nav>
    </>
  );
}
