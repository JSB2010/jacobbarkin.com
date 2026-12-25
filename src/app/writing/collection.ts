import type { SearchText } from "@/lib/page-metadata";
import { reporting, type Article, type ArticleSlug } from "./reporting";

export const masthead = "The Sun Devils’ Advocate";

const issueFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric", month: "long", timeZone: "UTC",
});

export const articles = (Object.keys(reporting) as ArticleSlug[])
  .map((slug) => {
    const article: Article = reporting[slug];
    return {
      ...article,
      slug,
      issue: issueFormatter.format(new Date(article.issueMonth)),
      citation: `${article.pages.includes("–") ? "pp." : "p."} ${article.pages}`,
    };
  })
  .sort((a, b) => b.issueMonth.localeCompare(a.issueMonth));

export const newsroomRoles = [
  { year: "2025", role: "Staff Writer, News and Features" },
  { year: "2026", role: "News Section Editor" },
  { year: "2027", role: "Managing Editor-in-Chief" },
] as const;

interface ResearchEntry {
  slug: string;
  title: string;
  search?: SearchText;
  course: string;
  isoDate: string;
  photo: { src: string; alt: string };
  summary: string;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long", timeZone: "UTC",
});

const paperEntries = [
  {
    slug: "postwar-gaza",
    title: "A Long-Term Postwar Solution for the Gaza Strip",
    search: {
      description: "A research paper arguing for a transitional government in Gaza, rebuilt schools and health care, and an eventual handoff to the Palestinian Authority.",
    },
    course: "Debate Honors",
    isoDate: "2026-03-08",
    photo: {
      src: "/photos/display/gaza-city-2007.webp",
      alt: "The Mediterranean beyond the rooftops of Gaza City in 2007.",
    },
    summary:
      "What would it take to rebuild schools and health care while restoring Palestinian self-government? In this paper I argue for a transitional government and an eventual handoff to the Palestinian Authority.",
    pdfDetails: "9 pages, 243 KB",
  },
  {
    slug: "airline-deregulation",
    title: "The Alignment of Consumer Interests after Global Airline Deregulation",
    search: {
      title: "Airline deregulation and consumer interests",
      description: "Did airline deregulation give travelers better choices? A research paper comparing fares, routes and competition, including Canada and Australia.",
    },
    course: "Global History of the Modern World",
    isoDate: "2025-04-29",
    photo: {
      src: "/photos/display/jfk-1973.webp",
      alt: "A Pan Am jet at a boarding gate in New York before U.S. airline deregulation.",
    },
    summary:
      "Did opening airline markets give travelers better choices? I compared fares, routes and competition across countries, including why Canada’s experience differed from Australia’s.",
    pdfDetails: "9 pages, 522 KB",
  },
] as const satisfies readonly (ResearchEntry & { pdfDetails: string })[];

export type PaperSlug = (typeof paperEntries)[number]["slug"];

export const papers = paperEntries.map((paper) => ({
  ...paper,
  date: dateFormatter.format(new Date(paper.isoDate)),
}));

// Transit has its own page and is listed in the sitemap separately.
const transit = {
  slug: "public-transportation",
  title: "How do you get to the slopes without a car?",
  course: "Capstone research",
  isoDate: "2024-01-12",
  photo: {
    src: "/photos/display/summer.webp",
    alt: "Forested slopes and ridgelines in Breckenridge in summer.",
  },
  summary: "I rely on transit to get around Denver. For my capstone, I looked at what it would take to ride a train to Union Station and a bus to the mountains on a single ticket.",
} as const satisfies ResearchEntry;

export const research = [
  ...papers.map((paper) => ({ ...paper, href: `/writing/${paper.slug}`, action: "Read the paper" })),
  {
    ...transit,
    date: dateFormatter.format(new Date(transit.isoDate)),
    href: "/public-transportation",
    action: "Paper and presentations",
  },
].sort((a, b) => b.isoDate.localeCompare(a.isoDate));
