export const collections = [
  { id: "kent-denver", title: "Kent Denver", slugs: ["access", "cafe-checkout", "emergency", "phones"] },
  { id: "community", title: "Community", slugs: ["young-americans", "plentiful"] },
  { id: "personal", title: "Personal", slugs: ["manhunt-crews", "poverlay", "dropsentinel"] },
] as const;

export type CollectionSlug = (typeof collections)[number]["slugs"][number];

// Only route names travel with the client-side railway. Article copy stays on the server.
export const featuredSlugs = ["kenzis", "kent-denver-alerts", "lucky-sparrow", "crestmoor", "safe-online-exam"] as const;
export const archiveSlugs = [
  "eli-barkin", "portfolio-website", "macos-apple-tv", "raspberry-pi-homelab", "macbook-pro-opencore",
] as const;

export const workSections = [
  { id: "featured", title: "Featured", slugs: featuredSlugs },
  ...collections,
  { id: "archive", title: "Archive", slugs: archiveSlugs },
] as const;

export function workPath(group: (typeof workSections)[number]["id"], slug: string) {
  return group === "archive" ? `/my-work/archive/${slug}` : `/my-work/${slug}`;
}
