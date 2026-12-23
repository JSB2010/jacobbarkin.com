import { selectedRepositories, type PublicRepository } from "@/app/projects/github-data";

export const dynamic = "force-dynamic";

const feed = "https://api.github.com/users/JSB2010/repos?type=owner&sort=pushed&per_page=100";
const hour = 3600;

function selectPublic(items: unknown): PublicRepository[] {
  if (!Array.isArray(items)) throw new Error("Unexpected repository feed");
  return selectedRepositories.flatMap((repo) => {
    const item = items.find((item) => item?.id === repo.id);
    if (!item || item.name !== repo.name || item.owner?.login !== "JSB2010"
      || item.private !== false || item.visibility !== "public"
      || item.fork !== false || item.archived !== false || item.disabled !== false) {
      return [];
    }
    const pushed = typeof item.pushed_at === "string" && Number.isFinite(Date.parse(item.pushed_at))
      ? new Date(item.pushed_at).toISOString().slice(0, 10)
      : repo.pushed;
    const language = typeof item.language === "string" && /^[A-Za-z0-9#+. -]{1,32}$/.test(item.language)
      ? item.language
      : repo.language;
    return [{ ...repo, language, pushed }];
  });
}

// Keep only reviewed public fields in memory. Worker isolates can be recycled
// at any time, so the browser also has a bundled copy for offline visits.
let snapshot: { repos: PublicRepository[]; stale: boolean; expires: number } | undefined;

export async function GET() {
  const now = Date.now();
  if (!snapshot || snapshot.expires <= now) {
    let retry = 300;
    try {
      const response = await fetch(feed, {
        cache: "no-store",
        credentials: "omit",
        // Workers supports manual or follow. Treat redirects as failed refreshes below.
        redirect: "manual",
        headers: { Accept: "application/vnd.github+json", "User-Agent": "jacobbarkin.com" },
        signal: AbortSignal.timeout(3500),
      });
      if (!response.ok) {
        if (response.status === 403 || response.status === 429) retry = hour;
        throw new Error("Repository feed unavailable");
      }
      const repos = selectPublic(await response.json());
      snapshot = { repos, stale: false, expires: now + hour * 1000 };
    } catch {
      snapshot = { repos: snapshot?.repos ?? selectedRepositories, stale: true, expires: now + retry * 1000 };
    }
  }

  const seconds = Math.max(0, Math.floor((snapshot.expires - Date.now()) / 1000));
  return Response.json({ repos: snapshot.repos, stale: snapshot.stale }, {
    headers: { "Cache-Control": `public, max-age=${Math.min(300, seconds)}, s-maxage=${seconds}` },
  });
}
