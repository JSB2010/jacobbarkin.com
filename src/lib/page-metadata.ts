import type { Metadata } from "next";

export const siteUrl = "https://jacobbarkin.com";
export const siteDescription =
  "I’m Jacob, a student at Kent Denver. I write for my school newspaper, build software and work on financial education and accessibility in Colorado.";

export function pageMetadata(title: string, description: string, path: string): Metadata {
  const fullTitle = path === "/" ? title : `${title} | Jacob Barkin`;
  const image = { url: "/images/jacob-barkin-preview.jpg", width: 1200, height: 630, alt: "Jacob Barkin’s introduction above Union Station, a Denver light rail train and the slopes of Breckenridge" };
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
