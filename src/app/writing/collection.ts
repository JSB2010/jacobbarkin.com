import { reporting } from "./reporting";

export const masthead = "The Sun Devils’ Advocate";

const issueFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric", month: "long", timeZone: "UTC",
});

export const articles = Object.entries(reporting)
  .map(([slug, article]) => ({
    ...article,
    slug,
    issue: issueFormatter.format(new Date(article.issueMonth)),
    citation: `${article.pages.includes("–") ? "pp." : "p."} ${article.pages}`,
  }))
  .sort((a, b) => b.issueMonth.localeCompare(a.issueMonth));

export const papers = [
  {
    slug: "postwar-gaza",
    title: "A Long-Term Postwar Solution for the Gaza Strip",
    course: "Debate Honors",
    date: "March 8, 2026",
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
    course: "Global History of the Modern World",
    date: "April 29, 2025",
    isoDate: "2025-04-29",
    photo: {
      src: "/photos/display/jfk-1973.webp",
      alt: "A Pan Am jet at a boarding gate in New York before U.S. airline deregulation.",
    },
    summary:
      "Did opening airline markets give travelers better choices? I compared fares, routes and competition across countries, including why Canada’s experience differed from Australia’s.",
    pdfDetails: "9 pages, 522 KB",
  },
] as const;
