import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ArticleJsonLd } from "@/components/json-ld";
import type { SearchText } from "@/lib/page-metadata";
import { projects, type ProjectSlug } from "./projects";
import styles from "./project.module.css";

type ProjectFrameProps = {
  slug: ProjectSlug;
  className: string;
  children: ReactNode;
};

export function ProjectFrame({ slug, className, children }: ProjectFrameProps) {
  const project: { title: string; description: string; website: string; search?: SearchText } =
    projects.find((project) => project.slug === slug)!;
  return (
    <article className={`${styles.story} ${className}`}>
      <ArticleJsonLd title={project.title} description={project.search?.description ?? project.description} path={`/projects/${slug}`}
        trail={[["Projects", "/projects"]]}
        details={{ about: { "@type": "WebSite", name: project.title, url: project.website } }} />
      <div className={`wrap ${styles.top}`}>
        <nav className={styles.path} aria-label="Breadcrumb">
          <Link href="/projects">Projects</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{project.title}</span>
        </nav>
        <a className="text-link" href={project.website} target="_blank" rel="noopener noreferrer">
          Visit live site <ArrowUpRight size={18} aria-hidden />
          <span className="sr-only"> for {project.title} (opens in a new tab)</span>
        </a>
      </div>
      {children}
    </article>
  );
}
