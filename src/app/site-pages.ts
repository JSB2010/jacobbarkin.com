import { stations } from "@/components/ride/stops";
import { articles, research } from "./writing/collection";
import { projects } from "./projects/projects";
import { archive } from "./projects/archive/archive";

interface PageLink {
  title: string;
  href: string;
}

/** The pages that aren't on the main line. Each branch leaves from the station at `from`. */
export const branchLines: { heading: string; from: string; links: PageLink[] }[] = [
  {
    heading: "About this site",
    from: "/sitemap",
    links: [
      { title: "Credits", href: "/credits" },
      { title: "Privacy policy", href: "/privacy" },
    ],
  },
  {
    heading: "Articles",
    from: "/writing",
    links: articles.map(({ title, slug }) => ({ title, href: `/writing/${slug}` })),
  },
  {
    heading: "Research",
    from: "/writing",
    links: research.map(({ title, href }) => ({ title, href })),
  },
  {
    heading: "Projects",
    from: "/projects",
    links: projects.map(({ title, slug }) => ({ title, href: `/projects/${slug}` })),
  },
  {
    heading: "Project archive",
    from: "/projects",
    links: [
      { title: "All archived projects", href: "/projects/archive" },
      ...archive.map(({ title, slug }) => ({ title, href: `/projects/archive/${slug}` })),
    ],
  },
];

/** Every public page. */
export const pages: PageLink[] = [
  ...stations.map(({ label, path }) => ({ title: label, href: path! })),
  ...branchLines.flatMap(({ links }) => links),
];
