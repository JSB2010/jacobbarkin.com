import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { groupFor, WorkArticle } from "./work-article";
import type { StorySlug } from "./catalog";
import { ExternalLink } from "@/components/external-link";
import styles from "./project.module.css";

type ProjectFrameProps = {
  slug: StorySlug;
  className: string;
  children: ReactNode;
};

export function ProjectFrame({ slug, className, children }: ProjectFrameProps) {
  const group = groupFor(slug);
  const project = group.entries.find(item => item.slug === slug)!;
  return (
    <WorkArticle slug={slug} className={`${styles.story} ${className}`}>
      <div className={`wrap ${styles.top}`}>
        <nav className={styles.path} aria-label="Breadcrumb">
          <Link href="/my-work">My Work</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/my-work#${group.id}`}>{group.title}</Link>
        </nav>
        {project.website && <ExternalLink className="text-link" href={project.website}>
          {project.websiteLabel ?? "Visit live site"} <ArrowUpRight size={18} aria-hidden />
          {!project.websiteLabel && <span className="sr-only"> for {project.title}</span>}
        </ExternalLink>}
      </div>
      {children}
    </WorkArticle>
  );
}
