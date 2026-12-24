import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/page-metadata";
import { articles, papers } from "./writing/collection";
import { projects } from "./projects/projects";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/", "/about", "/writing", "/advocacy", "/projects", "/contact",
    "/public-transportation", "/embed",
    ...[...articles, ...papers].map(({ slug }) => `/writing/${slug}`),
    ...projects.map(({ slug }) => `/projects/${slug}`),
    "/privacy", "/credits", "/macbook-pro-opencore", "/macos-apple-tv",
    "/portfolio-website", "/raspberry-pi-homelab",
  ];
  return paths.map((path) => ({ url: siteUrl + path }));
}
