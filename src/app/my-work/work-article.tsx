import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { ArticleJsonLd } from "@/components/json-ld";
import { archive } from "./archive/archive";
import { archiveIcons } from "./archive/icons";
import { workGroups, type StorySlug } from "./catalog";
import { ProjectThumbnail } from "./project-image";
import styles from "./project.module.css";

export function groupFor(slug: StorySlug) {
  return workGroups.find(group => group.entries.some(item => item.slug === slug))!;
}

const headings = {
  featured: "More featured work",
  "kent-denver": "More from Kent Denver",
  community: "More in Community",
  personal: "More personal work",
  archive: "More from the archive",
};

function Preview({ slug }: { slug: StorySlug }) {
  const hardware = archive.find(item => item.slug === slug && !("preview" in item));
  const Icon = hardware && archiveIcons[hardware.slug];
  return (
    <span className={styles.thumb} aria-hidden>
      {Icon ? <Icon strokeWidth={1.5} /> : <ProjectThumbnail slug={slug} alt="" lead={false} size="related" />}
    </span>
  );
}

// The article ends here. The page-wide train below this nav always leaves the category.
export function WorkArticle({ slug, className, children }: { slug: StorySlug; className: string; children: ReactNode }) {
  const { id, title, entries } = groupFor(slug);
  const index = entries.findIndex(item => item.slug === slug);
  const current = entries[index];
  const related = [...entries.slice(index + 1), ...entries.slice(0, index)].slice(0, 2);
  return (
    <>
      <article className={className}>
        <ArticleJsonLd title={current.title} description={current.summary} path={current.href}
          trail={[["My Work", "/my-work"], [title, `/my-work#${id}`]]}
          details={current.website ? { about: { "@type": "WebSite", name: current.title, url: current.website } } : undefined} />
        {children}
      </article>
      {related.length > 0 && (
        <nav className={styles.related} aria-label="Related work">
          <div className="wrap">
            <h2>
              <Link href={`/my-work#${id}`}>{headings[id]} <ArrowUpRight size={20} aria-hidden /></Link>
            </h2>
            <ul className={styles.siblings}>
              {related.map(item => (
                <li key={item.slug}>
                  <Link href={item.href} prefetch={false}>
                    <Preview slug={item.slug} />
                    <span>
                      <strong>{item.title} <ArrowRight size={18} aria-hidden /></strong>
                      <span>{item.description}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      )}
    </>
  );
}
