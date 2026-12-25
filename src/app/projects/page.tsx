import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { GitHubIcon } from "@/components/github-icon";
import { pageMetadata } from "@/lib/page-metadata";
import { projects } from "./projects";
import { GitHubRepos } from "./github-repos";
import { ProjectCarousel } from "./project-carousel";
import { ProjectThumbnail } from "./project-image";
import styles from "./index.module.css";

export const metadata = pageMetadata(
  "Software for Colorado schools and nonprofits",
  "Software I’ve built for schools, nonprofits and businesses in Colorado, with screenshots, engineering notes and public repositories.",
  "/projects",
);

export default function ProjectsPage() {
  return (
    <div className={`wrap ${styles.index}`}>
      <header className={styles.intro}>
        <a className="text-link" href="#github">
          <GitHubIcon width={20} aria-hidden /> <span><span className={styles.prefix}>Code on </span>GitHub</span> <ArrowDown size={18} aria-hidden />
        </a>
      </header>

      <ProjectCarousel>
        {projects.map(({ slug, title, description, website, alt }, index) => (
          <li key={slug} id={slug} className={styles.card}>
            <div className={styles.screen}>
              <ProjectThumbnail slug={slug} alt={alt} lead={index === 0} />
            </div>
            <div className={styles.copy}>
              <h2>{title}</h2>
              <p>{description}</p>
              <div className={styles.actions}>
                <Link href={`/projects/${slug}`} className="text-link">
                  Read more<span className="sr-only"> about {title}</span> <ArrowRight size={18} aria-hidden />
                </Link>
                <a className="text-link" href={website} target="_blank" rel="noopener noreferrer">
                  Live site <ArrowUpRight size={18} aria-hidden />
                  <span className="sr-only"> for {title} (opens in a new tab)</span>
                </a>
              </div>
            </div>
          </li>
        ))}
      </ProjectCarousel>
      <p className={styles.older}>
        Past projects, from a Mac desktop on an Apple TV to a Raspberry Pi home server.{" "}
        <Link className="text-link" href="/projects/archive">
          Project archive <ArrowRight size={18} aria-hidden />
        </Link>
      </p>
      <GitHubRepos />
    </div>
  );
}
