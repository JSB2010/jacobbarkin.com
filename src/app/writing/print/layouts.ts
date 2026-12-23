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
};

export function getPrintLayout(slug: string, pageRange: string) {
  if (!Object.hasOwn(previews, slug)) return null;
  const [first, last] = pageRange.split("–");
  const pages = [{ number: first, src: `/writing/advocate/${slug}.webp` }];
  if (last) pages.push({ number: last, src: `/writing/advocate/${slug}-continued.webp` });
  return { preview: previews[slug as keyof typeof previews], pages };
}
