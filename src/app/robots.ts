import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/page-metadata";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    // Sign-in, signatures and the embed checker carry noindex. Crawlers have to load a page to see that.
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/admin"],
      // Search engines and assistants can quote the site. Nobody has permission to train on it. See https://contentsignals.org.
      other: { "Content-Signal": "ai-train=no, search=yes, ai-input=yes" },
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
