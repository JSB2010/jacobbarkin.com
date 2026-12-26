import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/page-metadata";
import { workGroups } from "./my-work/catalog";
import { pages } from "./site-pages";

export const dynamic = "force-static";

// Search engines stop trusting dates that move with every deploy.
const refreshed = new Set([
  "/my-work", ...workGroups.flatMap(group => group.entries.map(entry => entry.href)),
  "/about", "/advocacy", "/sitemap",
]);

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map(({ href }) => ({
    url: siteUrl + href,
    lastModified: refreshed.has(href) ? "2026-12-26" : "2026-12-25",
  }));
}
