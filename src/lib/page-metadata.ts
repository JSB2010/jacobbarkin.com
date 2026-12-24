import type { Metadata } from "next";

export const siteUrl = "https://jacobbarkin.com";
export const siteDescription =
  "I’m Jacob, a student at Kent Denver. I edit my school newspaper, build software and work on financial education and public policy in Colorado.";

export function pageMetadata(title: string, description: string, path: string): Metadata {
  const fullTitle = path === "/" ? title : `${title} | Jacob Barkin`;
  const image = { url: "/images/jacob-barkin-preview.jpg", width: 1200, height: 630, alt: "“Hi, I’m Jacob Barkin” above an illustrated Denver light rail train at Union Station" };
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
