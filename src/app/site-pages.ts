import { articles, research } from "./writing/collection";
import { projects } from "./projects/projects";
import { archive } from "./projects/archive/archive";

interface PageLink {
  title: string;
  href: string;
  noindex?: boolean;
}

// The human directory also includes public tools that opt out of search.
export const groups: { heading: string; links: PageLink[] }[] = [
  {
    heading: "Main pages",
    links: [
      { title: "Home", href: "/" },
      { title: "Youth advocacy", href: "/advocacy" },
      { title: "Writing and editing", href: "/writing" },
      { title: "Projects", href: "/projects" },
      { title: "About me", href: "/about" },
      { title: "Contact", href: "/contact" },
    ],
  },
  {
    heading: "Articles",
    links: articles.map(({ title, slug }) => ({ title, href: `/writing/${slug}` })),
  },
  {
    heading: "Research",
    links: research.map(({ title, href }) => ({ title, href })),
  },
  {
    heading: "Projects",
    links: projects.map(({ title, slug }) => ({ title, href: `/projects/${slug}` })),
  },
  {
    heading: "Project archive",
    links: [
      { title: "All archived projects", href: "/projects/archive" },
      ...archive.map(({ title, slug }) => ({ title, href: `/projects/archive/${slug}` })),
    ],
  },
  {
    heading: "Site and tools",
    links: [
      { title: "Credits", href: "/credits" },
      { title: "Privacy policy", href: "/privacy" },
      { title: "Designer credit", href: "/embed" },
      { title: "Embed checker", href: "/embed/debug", noindex: true },
      { title: "Email signatures", href: "/signatures", noindex: true },
      { title: "Sitemap", href: "/sitemap" },
    ],
  },
];
