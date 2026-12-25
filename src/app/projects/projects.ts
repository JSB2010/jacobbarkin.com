import { pageMetadata, type SearchText } from "@/lib/page-metadata";

// Cards and links use title and description. Search results and shared links use search.
export const projects = [
  {
    slug: "kenzis",
    website: "https://register.kenziscauses.org/",
    title: "Kenzi’s Causes",
    description: "Families register for Toy Shop in English or Spanish. Volunteers check families in at six locations across Colorado.",
    alt: "Kenzi’s Causes registration page listing all six Colorado Toy Shop locations",
    search: {
      title: "Kenzi’s Causes Toy Shop registration",
      description: "The registration and check-in system I built for Kenzi’s Causes Toy Shop. In 2026, 3,596 families registered online in English or Spanish.",
    },
  },
  {
    slug: "kent-denver-alerts",
    website: "https://alerts.kentdenver.org/",
    title: "Kent Denver Alerts",
    description: "Kent Denver sends students, staff and families emergency alerts and schedule changes by text and email.",
    alt: "Kent Denver’s alert signup form alongside a view of campus",
    search: {
      title: "Kent Denver Alerts: school texts and emails",
      description: "I helped build the system that sends Kent Denver’s emergency alerts and schedule changes by text and email in the languages families use at home.",
    },
  },
  {
    slug: "lucky-sparrow",
    website: "https://luckysparrowmahjong.com/",
    title: "Lucky Sparrow Mahjong",
    description: "Mahjong players find a game at their level, reserve a seat with friends or request a private lesson.",
    alt: "Lucky Sparrow’s homepage with mahjong tiles and options for group sessions and private lessons",
    search: {
      title: "Lucky Sparrow Mahjong booking site",
      description: "The booking site and instructor dashboard I built for mahjong classes and open play in Denver, with checkout, seat holds and printable rosters.",
    },
  },
  {
    slug: "crestmoor",
    website: "https://crestmoorhoa.org/",
    title: "Crestmoor Park HOA",
    description: "Neighbors look each other up in a private directory. The HOA keeps one roster for the website and printed copies.",
    alt: "Crestmoor Park One’s homepage with a historic aerial view of the neighborhood",
    search: {
      title: "Crestmoor Park HOA website and directory",
      description: "How I rebuilt the Crestmoor Park Home Owners Association website in Denver, with a private resident directory, meeting minutes and dues information.",
    },
  },
  {
    slug: "safe-online-exam",
    website: "https://safeonlineexam.com/",
    title: "Safe Online Exam",
    description: "Students take Canvas quizzes in Safe Exam Browser with the tools their teacher has chosen for each exam.",
    alt: "A teacher’s view of three physics quizzes and their setup status in Safe Online Exam",
    search: {
      title: "Safe Online Exam for Canvas quizzes",
      description: "I built Safe Online Exam to connect Canvas with Safe Exam Browser. Teachers choose the tools for each quiz and students open it from their course page.",
    },
  },
] as const;

export type ProjectSlug = (typeof projects)[number]["slug"];

export function projectMetadata(slug: ProjectSlug) {
  const { title, description, search }: { title: string; description: string; search?: SearchText } =
    projects.find((item) => item.slug === slug)!;
  return pageMetadata(search?.title ?? title, search?.description ?? description, `/projects/${slug}`);
}
