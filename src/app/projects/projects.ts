import { pageMetadata } from "@/lib/page-metadata";

export const projects = [
  {
    slug: "kenzis",
    website: "https://register.kenziscauses.org/",
    title: "Kenzi’s Causes",
    description: "Families register for Toy Shop in English or Spanish. Volunteers check families in at six locations across Colorado.",
    alt: "Kenzi’s Causes registration page listing all six Colorado Toy Shop locations",
  },
  {
    slug: "kent-denver-alerts",
    website: "https://alerts.kentdenver.org/",
    title: "Kent Denver Alerts",
    description: "Kent Denver sends students, staff and families emergency alerts and schedule changes by text and email.",
    alt: "Kent Denver’s alert signup form alongside a view of campus",
  },
  {
    slug: "lucky-sparrow",
    website: "https://luckysparrowmahjong.com/",
    title: "Lucky Sparrow Mahjong",
    description: "Mahjong players find a game at their level, reserve a seat with friends or request a private lesson.",
    alt: "Lucky Sparrow’s homepage with mahjong tiles and options for group sessions and private lessons",
  },
  {
    slug: "crestmoor",
    website: "https://crestmoorhoa.org/",
    title: "Crestmoor Park HOA",
    description: "Neighbors look each other up in a private directory. The HOA keeps one roster for the website and printed copies.",
    alt: "Crestmoor Park One’s homepage with a historic aerial view of the neighborhood",
  },
  {
    slug: "safe-online-exam",
    website: "https://safeonlineexam.com/",
    title: "Safe Online Exam",
    description: "Students take Canvas quizzes in Safe Exam Browser with the tools their teacher has chosen for each exam.",
    alt: "A teacher’s view of three physics quizzes and their setup status in Safe Online Exam",
  },
] as const;

export type ProjectSlug = (typeof projects)[number]["slug"];

export function projectMetadata(slug?: ProjectSlug) {
  const project = projects.find((item) => item.slug === slug);
  const title = project?.title ?? "Projects";
  const description = project?.description ??
    "Software I’ve built for schools, nonprofits and businesses in Colorado, with screenshots, engineering notes and public repositories.";
  const path = project ? `/projects/${project.slug}` : "/projects";
  return pageMetadata(title, description, path);
}
