import Link from "next/link";
import { Archive, ArrowDown, ArrowRight, ArrowUpRight, HandHeart, MountainSnow, School } from "lucide-react";
import { GitHubIcon } from "@/components/github-icon";
import { pageMetadata } from "@/lib/page-metadata";
import { ExternalLink } from "@/components/external-link";
import { archive } from "./archive/archive";
import { archiveIcons } from "./archive/icons";
import { workGroups } from "./catalog";
import { collections } from "./collections";
import { featured, library } from "./projects";
import { GitHubRepos } from "./github-repos";
import { ProjectCarousel } from "./project-carousel";
import { ProjectThumbnail } from "./project-image";
import styles from "./index.module.css";

export const metadata = pageMetadata(
  "My Work",
  "Explore software I built at Kent Denver, work with nonprofits and businesses, weekend experiments and my first websites. With screenshots and code.",
  "/my-work",
);

const sections = {
  "kent-denver": {
    icon: School,
    intro: <>Tools I built for the people who run <Link href="/about#kent-denver">my school</Link>.</>,
  },
  community: {
    icon: HandHeart,
    intro: <>Work with <Link href="/advocacy#financial-education">Young Americans Bank</Link> and a food access nonprofit.</>,
  },
  personal: {
    icon: MountainSnow,
    intro: <>Experiments inspired by friends, <Link href="/about#outside">skiing</Link> and everyday annoyances.</>,
  },
};

type Entry = {
  slug: string;
  title: string;
  description: string;
  website?: string;
  websiteLabel?: string;
  repository?: string;
  archived?: boolean;
};

function ProjectEntry({ slug, title, description, website, websiteLabel, repository, archived }: Entry) {
  const external = website ?? repository;
  return (
    <li className={styles.entry}>
      <div className={styles.preview}>
        <ProjectThumbnail slug={slug} alt="" lead={false} size="list" />
      </div>
      <div className={styles.summary}>
        <h3>
          <Link href={archived ? `/my-work/archive/${slug}` : `/my-work/${slug}`} prefetch={false}>
            {title}<ArrowRight size={19} aria-hidden />
          </Link>
        </h3>
        <p>{description}</p>
        {external && (
          <ExternalLink className="text-link" href={external}>
            {websiteLabel ?? (repository ? "View on GitHub" : "Visit website")} <ArrowUpRight size={16} aria-hidden />
            {!websiteLabel?.includes(title) && <span className="sr-only"> for {title}</span>}
          </ExternalLink>
        )}
      </div>
    </li>
  );
}

export default function MyWorkPage() {
  return (
    <div className={`wrap ${styles.index}`}>
      <nav className={styles.intro} aria-label="My Work categories" id="sections">
        {workGroups.map(({ id, title, entries }) => (
          <a key={id} href={`#${id}`}>{title} <span>{entries.length}</span></a>
        ))}
        <a href="#github"><GitHubIcon width={19} aria-hidden /> GitHub <ArrowDown size={17} aria-hidden /></a>
      </nav>

      <ProjectCarousel>
        {featured.map(({ slug, title, description, website, alt }, index) => (
          <li key={slug} id={slug} className={styles.card}>
            <div className={styles.screen}>
              <ProjectThumbnail slug={slug} alt={alt} lead={index === 0} />
            </div>
            <div className={styles.copy}>
              <h3>{title}</h3>
              <p>{description}</p>
              <div className={styles.actions}>
                <Link href={`/my-work/${slug}`} className="text-link">
                  Read more<span className="sr-only"> about {title}</span> <ArrowRight size={18} aria-hidden />
                </Link>
                <ExternalLink className="text-link" href={website}>
                  Live site <ArrowUpRight size={18} aria-hidden />
                  <span className="sr-only"> for {title}</span>
                </ExternalLink>
              </div>
            </div>
          </li>
        ))}
      </ProjectCarousel>

      <div id="collection" className={styles.collection}>
        {collections.map(({ id, title, slugs }) => {
          const { icon: Icon, intro } = sections[id];
          return (
            <section key={id} id={id} aria-labelledby={`${id}-heading`} className={styles.group}>
              {/* Keep old bookmarks working after renaming this section. */}
              {id === "personal" && <span id="for-fun" aria-hidden className={styles.bookmark} />}
              <header>
                <h2 id={`${id}-heading`}><Icon aria-hidden />{title}</h2>
                <p>{intro}</p>
              </header>
              <ul className={styles.entries}>
                {slugs.map(slug => <ProjectEntry key={slug} slug={slug} {...library[slug]} />)}
              </ul>
            </section>
          );
        })}
        <section id="archive" aria-labelledby="archive-heading" className={styles.group}>
          <header>
            <h2 id="archive-heading"><Archive aria-hidden />Archive</h2>
            <p>My first websites and the old hardware I taught new tricks.</p>
          </header>
          <ul className={styles.entries}>
            {archive.map(item => "preview" in item && (
              <ProjectEntry key={item.slug} {...item} archived />
            ))}
          </ul>
          <ul className={styles.past}>
            {archive.map(item => {
              if ("preview" in item) return null;
              const { slug, title, description } = item;
              const Icon = archiveIcons[slug];
              return (
                <li key={slug}>
                  <Link href={`/my-work/archive/${slug}`} prefetch={false}>
                    <Icon aria-hidden /> {title} <ArrowRight size={18} aria-hidden />
                  </Link>
                  <p>{description}</p>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
      <GitHubRepos />
    </div>
  );
}
