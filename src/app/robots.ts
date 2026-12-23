import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/page-metadata";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/sign-in", "/signatures", "/embed/debug"] },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
