import { siteUrl, socialImage } from "@/lib/page-metadata";

const author = { "@type": "Person", "@id": `${siteUrl}/#jacob`, name: "Jacob Barkin", url: siteUrl };

const person = {
  ...author,
  image: `${siteUrl}/photos/jacob.webp`,
  description:
    "Student and software developer in Denver, Colorado. Managing Editor-in-Chief of The Sun Devils’ Advocate at Kent Denver School and Senate District 31 representative on the Colorado Youth Advisory Council.",
  affiliation: { "@type": "School", name: "Kent Denver School", url: "https://www.kentdenver.org" },
  memberOf: [
    { "@type": "Organization", name: "Colorado Youth Advisory Council" },
    { "@type": "Organization", name: "Young Americans Center for Financial Education Youth Advisory Board" },
  ],
  sameAs: ["https://github.com/JSB2010", "https://www.linkedin.com/in/jacobbarkin"],
  knowsAbout: ["Software development", "Accessibility", "Public transit", "Journalism", "Financial education", "Education technology"],
};

const website = {
  "@type": "WebSite",
  "@id": `${siteUrl}/#website`,
  name: "Jacob Barkin",
  url: siteUrl,
  inLanguage: "en-US",
  publisher: { "@id": author["@id"] },
};

function JsonLd({ graph }: { graph: object[] }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }} />;
}

export const SiteJsonLd = () => <JsonLd graph={[person, website]} />;

export const ProfileJsonLd = () => (
  <JsonLd graph={[{ "@type": "ProfilePage", url: `${siteUrl}/about`, name: "About Jacob Barkin", mainEntity: person }]} />
);

type ArticleJsonLdProps = {
  type?: "Article" | "NewsArticle" | "ScholarlyArticle";
  title: string;
  description: string;
  path: string;
  /** The pages above this one, from the top. */
  trail: readonly (readonly [name: string, path: string])[];
  /** Other schema.org properties, such as datePublished. */
  details?: object;
};

/** One piece of work and where it sits on the site. */
export function ArticleJsonLd({ type = "Article", title, description, path, trail, details }: ArticleJsonLdProps) {
  const url = siteUrl + path;
  return (
    <JsonLd graph={[
      {
        "@type": type,
        headline: title,
        description,
        url,
        mainEntityOfPage: url,
        image: siteUrl + socialImage(path),
        inLanguage: "en-US",
        author,
        isPartOf: { "@id": website["@id"] },
        ...details,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [...trail, [title, path] as const].map(([name, item], index) => ({
          "@type": "ListItem", position: index + 1, name, item: siteUrl + item,
        })),
      },
    ]} />
  );
}
