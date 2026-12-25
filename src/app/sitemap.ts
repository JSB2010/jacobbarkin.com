import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/page-metadata";
import { articles, papers } from "./writing/collection";
import { archive } from "./projects/archive/archive";
import { projects } from "./projects/projects";

export const dynamic = "force-static";

// shortcut: one date for the redesign, give a page its own date when its content changes.
// Search engines stop trusting dates that move with every deploy.
const lastModified = "2026-12-25";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/", "/about", "/writing", "/advocacy", "/projects", "/contact",
    "/public-transportation", "/embed",
    ...[...articles, ...papers].map(({ slug }) => `/writing/${slug}`),
    ...projects.map(({ slug }) => `/projects/${slug}`),
    "/projects/archive", ...archive.map(({ slug }) => `/projects/archive/${slug}`),
    "/privacy", "/credits",
  ];
  return paths.map((path) => ({ url: siteUrl + path, lastModified }));
}
