import { siteDescription, siteUrl } from "@/lib/page-metadata";

const graph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${siteUrl}/#jacob`,
      name: "Jacob Barkin",
      url: siteUrl,
      image: `${siteUrl}/photos/jacob.webp`,
      description: siteDescription,
      affiliation: { "@type": "School", name: "Kent Denver School" },
      sameAs: ["https://github.com/JSB2010", "https://www.linkedin.com/in/jacobbarkin"],
      knowsAbout: ["Software development", "Accessibility", "Public transit", "Journalism", "Financial education"],
    },
    {
      "@type": "WebSite",
      name: "Jacob Barkin",
      url: siteUrl,
      inLanguage: "en-US",
      author: { "@id": `${siteUrl}/#jacob` },
    },
  ],
};

export default function JsonLd() {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }} />;
}
