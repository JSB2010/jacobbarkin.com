const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { existsSync, readFileSync } = require("node:fs");
const { join } = require("node:path");

// The package script invokes Node. Use the project's Bun runtime to import TS
// and resolve the same @/ aliases that the app uses, without starting Next.
if (!process.versions.bun) {
  execFileSync("bun", [__filename], { stdio: "inherit" });
} else {
  verify().catch((error) => { console.error(error); process.exitCode = 1; });
}

async function verify() {
  // This script runs in its own Bun process. Never send or inspect a real key.
  delete process.env.GITHUB_TOKEN;
  const { GET } = await import("../src/app/api/github-repos/route.ts");
  const { selectedRepositories, filterRepositories } = await import("../src/app/projects/github-data.ts");
  const [first, second] = selectedRepositories;
  const example = {
    ...first,
    fork: false,
    archived: false,
    disabled: false,
    visibility: "public",
    private: false,
    owner: { login: "JSB2010" },
    description: "Never display unreviewed content",
    homepage: "https://example.invalid",
    pushed_at: "2030-03-04T00:00:00Z",
    language: "Java",
  };

  const originalFetch = globalThis.fetch;
  const originalNow = Date.now;
  const originalWarn = console.warn;
  const warnings = [];
  const requests = [];
  const testToken = "synthetic-feed-credential";
  let now = originalNow();
  let results;
  Date.now = () => now;
  console.warn = (...args) => warnings.push(...args);
  globalThis.fetch = async (url, options) => {
    requests.push({ url, options });
    const result = results.shift();
    if (result instanceof Error) throw result;
    return result;
  };

  async function refresh(...next) {
    now += 3600_001;
    results = [...next];
    const before = requests.length;
    const response = await GET();
    assert.equal(requests.length - before, next.length);
    for (const [index, { url, options }] of requests.slice(before).entries()) {
      assert.equal(url, "https://api.github.com/users/JSB2010/repos?type=owner&sort=pushed&per_page=100");
      assert.equal(options.credentials, "omit");
      assert.equal(options.redirect, "manual");
      assert.equal(new Headers(options.headers).get("Authorization"),
        index === 0 && process.env.GITHUB_TOKEN ? `Bearer ${testToken}` : null);
    }
    assert.equal(response.status, 200);
    assert.match(response.headers.get("cache-control"), /s-maxage=/);
    assert.ok(!(await response.clone().text()).includes(testToken));
    return response.json();
  }

  try {
    assert.deepEqual(await refresh(new Error("offline")), { repos: selectedRepositories, stale: true });
    process.env.GITHUB_TOKEN = ` ${testToken} `;
    const good = await refresh(Response.json([example, { ...example, id: -1, name: "unreviewed" }]));
    assert.deepEqual(good, {
      stale: false,
      repos: [{ ...first, pushed: "2030-03-04", language: "Java" }],
    });
    assert.deepEqual(await (await GET()).json(), good);
    assert.equal(requests.length, 2, "Repeated requests should reuse the snapshot");
    assert.deepEqual(await refresh(new Response(testToken, { status: 401 }), Response.json([example])), good);
    for (const status of [403, 429]) {
      assert.deepEqual(await refresh(new Response(testToken, { status })), { ...good, stale: true });
      now += 900_000;
      const before = requests.length;
      await GET();
      assert.equal(requests.length, before, "Back off after a rate limit");
    }
    assert.deepEqual(await refresh(Response.redirect("https://example.invalid/")), { ...good, stale: true });
    assert.deepEqual(await refresh(Response.json({})), { ...good, stale: true });
    assert.deepEqual(await refresh(new Error(testToken)), { ...good, stale: true });
    assert.deepEqual(warnings, ["network", 401, 403, 429, 302, "invalid_data", "network"]
      .map(reason => ({ event: "github_repository_refresh_failed", reason })));

    for (const change of [
      { private: true }, { visibility: "private" }, { disabled: true }, { fork: true },
      { archived: true }, { owner: { login: "unrelated" } }, { owner: null },
      { id: -1 }, { name: "renamed" }, { visibility: undefined },
    ]) {
      const feed = await refresh(Response.json([{ ...example, ...change }]));
      assert.deepEqual(feed, { repos: [], stale: false }, JSON.stringify(change));
    }
    const empty = await refresh(new Error("offline"));
    assert.deepEqual(empty.repos, [], "Do not restore removed repositories after a failed refresh");
  } finally {
    delete process.env.GITHUB_TOKEN;
    console.warn = originalWarn;
    globalThis.fetch = originalFetch;
    Date.now = originalNow;
  }

  assert.equal(new Set(selectedRepositories.map(({ id }) => id)).size, selectedRepositories.length);
  assert.deepEqual(filterRepositories(selectedRepositories, "  safe online EXAM ", "", "recent"), [first]);
  assert.deepEqual(filterRepositories(selectedRepositories, "Next.js", "Python", "name"), []);
  assert.deepEqual(filterRepositories([first, second], "", "", "name"), [second, first]);
  assert.deepEqual(filterRepositories([second, first], "", "", "recent"), [first, second]);
  assert.ok(filterRepositories(selectedRepositories, "", "Python", "name").every((repo) => repo.language === "Python"));
  console.log("Verified scoped GitHub auth, public filtering, cache, failure recovery, search, language and sorting.");

  const dir = join(process.cwd(), "src/app/projects");
  const page = readFileSync(join(dir, "page.tsx"), "utf8");
  const manifest = readFileSync(join(dir, "projects.ts"), "utf8");
  const github = readFileSync(join(dir, "github-repos.tsx"), "utf8");
  assert.match(page, /<GitHubRepos\b/);
  assert.match(github, /href="https:\/\/github\.com\/JSB2010"/);
  assert.match(github, /fetch\("\/api\/github-repos"/);
  assert.match(page, /projects\.map\(/);
  const slugs = [...manifest.matchAll(/slug: "([a-z-]+)"/g)].map(([, slug]) => slug);
  assert.deepEqual(slugs, ["kenzis", "kent-denver-alerts", "lucky-sparrow", "crestmoor", "safe-online-exam"]);
  for (const slug of slugs) {
    assert.ok(existsSync(join(dir, slug, "page.tsx")), `Missing project page for ${slug}`);
  }
  console.log("Verified five curated project routes and the GitHub directory.");
}
