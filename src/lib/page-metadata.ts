import type { Metadata } from "next";

export const siteUrl = "https://jacobbarkin.com";
export const siteDescription =
  "I’m Jacob Barkin, a student at Kent Denver School. I build software for Colorado schools and nonprofits, edit the school newspaper and work on youth policy.";

// Utility pages share the homepage's card. scripts/social-images.mjs draws one for every other page.
const shared = new Set(["/", "/sitemap", "/credits", "/privacy"]);
export const socialImage = (path: string) =>
  shared.has(path) ? "/images/jacob-barkin-preview.jpg" : `/images/social${path}.jpg`;

/** The title and description search results show, where the ones on the page need more context. */
export interface SearchText {
  title?: string;
  description?: string;
}

export function pageMetadata(title: string, description: string, path: string, cardTitle?: string): Metadata {
  const fullTitle = path === "/" ? title : `${title} | Jacob Barkin`;
  const image = {
    url: socialImage(path), width: 1200, height: 630,
    alt: shared.has(path)
      ? "“Hi, I’m Jacob Barkin” above an illustration of me and my dog, Hagen, at Union Station"
      : cardTitle
        ? `“${cardTitle}” above an illustration of Jacob Barkin and his dog, Hagen`
        : `Illustrated cover for ${title}, featuring Jacob Barkin and his dog, Hagen`,
  };
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle, description, url: path,
      siteName: "Jacob Barkin", locale: "en_US", type: "website", images: [image],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [image] },
  };
}

/** Sharing cards show the heading, which can be much shorter than the search title. */
export function workMetadata(
  path: string,
  story: { title: string; heading?: string; description: string; search?: SearchText },
): Metadata {
  const { title, heading, description, search } = story;
  const meta = pageMetadata(search?.title ?? title, search?.description ?? description, path, heading ?? title);
  return {
    ...meta,
    openGraph: { ...meta.openGraph, type: "article", authors: ["Jacob Barkin"], section: "My Work" },
  };
}
