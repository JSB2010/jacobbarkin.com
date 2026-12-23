import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { GitHubIcon } from "@/components/github-icon";
import { projectMetadata, projects } from "./projects";
import { GitHubRepos } from "./github-repos";
import { ProjectCarousel } from "./project-carousel";
import { ProjectThumbnail } from "./project-image";
import styles from "./index.module.css";

export const metadata = projectMetadata();

export default function ProjectsPage() {
  return (
    <div className={`wrap ${styles.index}`}>
      <header className={styles.intro}>
        <h1 className="display">Projects</h1>
        <a className="text-link" href="#github">
          <GitHubIcon width={20} aria-hidden /> <span><span className={styles.prefix}>Code on </span>GitHub</span> <ArrowDown size={18} aria-hidden />
        </a>
      </header>

      <ProjectCarousel>
        {projects.map(({ slug, title, description, website, alt }, index) => (
          <li key={slug} id={slug} className={styles.card}>
            <div className={styles.screen}>
              <ProjectThumbnail src={`/projects/cards/${slug}.webp`} alt={alt}
                loading={index < 3 ? "eager" : "lazy"} />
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
      <GitHubRepos />
    </div>
  );
}
