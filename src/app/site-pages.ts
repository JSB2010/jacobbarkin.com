import { stations } from "@/components/ride/stops";
import { articles, research } from "./writing/collection";
import { workGroups } from "./my-work/catalog";

interface PageLink {
  title: string;
  href: string;
}

/** Each branch leaves from `from`. An optional heading link goes to the section on that page. */
export const branchLines: { heading: string; from: string; href?: string; links: PageLink[] }[] = [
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
  ...workGroups.map(({ id, title, entries }) => ({
    heading: title,
    from: "/my-work",
    href: `/my-work#${id}`,
    links: entries.map(({ title, href }) => ({ title, href })),
  })),
];

/** Every public page. Section shortcuts belong only in the HTML sitemap. */
export const pages: PageLink[] = [
  ...stations.map(({ label, path }) => ({ title: label, href: path! })),
  ...branchLines.flatMap(({ links }) => links),
];
