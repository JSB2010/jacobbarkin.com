import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/page-metadata";
import { groups } from "./site-pages";

export const dynamic = "force-static";

// shortcut: one date for the redesign, give a page its own date when its content changes.
// Search engines stop trusting dates that move with every deploy.
const lastModified = "2026-12-25";

export default function sitemap(): MetadataRoute.Sitemap {
  return groups.flatMap(({ links }) => links
    .filter(({ noindex }) => !noindex)
    .map(({ href }) => ({ url: siteUrl + href, lastModified })));
}
