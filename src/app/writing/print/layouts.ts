import type { StaticImageData } from "next/image";
import type { ArticleSlug } from "../reporting";
import ai from "../ai-and-kds.webp";
import jones from "../mr-jones.webp";
import seminar from "./college-seminar.webp";
import mockTrial from "./mock-trial.webp";
import ates from "./mr-ates.webp";
import journalism from "./new-journalism-course.webp";

export const previews = {
  "ai-and-kds": ai,
  "mr-jones": jones,
  "college-seminar": seminar,
  "mock-trial": mockTrial,
  "mr-ates": ates,
  "new-journalism-course": journalism,
} satisfies Record<ArticleSlug, StaticImageData>;

export function getPrintLayout(slug: ArticleSlug, pageRange: string) {
  const [first, last] = pageRange.split("–");
  const pages = [{ number: first, src: `/writing/advocate/${slug}.webp` }];
  if (last) pages.push({ number: last, src: `/writing/advocate/${slug}-continued.webp` });
  return { preview: previews[slug], pages };
}
