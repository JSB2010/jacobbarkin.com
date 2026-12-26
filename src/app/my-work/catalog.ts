import { archive, type ArchiveSlug } from "./archive/archive";
import { workPath, workSections } from "./collections";
import { featured, library, type Project, type ProjectSlug } from "./projects";

export type StorySlug = ProjectSlug | ArchiveSlug;
type Entry = Project & { slug: StorySlug };

export const workGroups = workSections.map(group => {
  const items: readonly Entry[] = group.id === "featured" ? featured
    : group.id === "archive" ? archive
    : group.slugs.map(slug => ({ slug, ...library[slug] }));
  return {
    id: group.id,
    title: group.title,
    entries: items.map(item => ({
      slug: item.slug, title: item.title, description: item.description, href: workPath(group.id, item.slug),
      summary: item.search?.description ?? item.description,
      website: item.website,
      websiteLabel: item.websiteLabel,
      repository: item.repository,
    })),
  };
});
