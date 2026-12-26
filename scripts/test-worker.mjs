#!/usr/bin/env node

// Exercise the packaged Worker, including the scheduled handler and static assets.
// Run with Node after bun run build:worker. Pass --serve to keep the tested
// server running for Lighthouse. No Cloudflare login is needed.
import assert from "node:assert/strict";
import { execFileSync, fork } from "node:child_process";
import { once } from "node:events";
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parse } from "parse5";

const root = resolve(import.meta.dirname, "..");
const wrangler = join(root, "node_modules/wrangler/bin/wrangler.js");
const serve = process.argv.includes("--serve");
const requestedPort = serve ? Number(process.env.PORT ?? 8793) : 0;
assert(!serve || (Number.isInteger(requestedPort) && requestedPort > 0 && requestedPort <= 65535),
  "PORT must be an integer from 1 to 65535.");
assert(existsSync(join(root, ".open-next/worker.js")), "Run bun run build:worker first.");
// A 204 alone can't tell us if the Next compiler removed the server's info logs.
const handler = readFileSync(join(root, ".open-next/server-functions/default/handler.mjs"), "utf8");
assert(handler.includes("web_vital"), "Missing Web Vitals logging in the packaged Worker");

// A Worker built with local .env files may already contain credentials, even
// when Wrangler runs with a clean environment. Reject it before spinning up.
const bundledEnv = await import("../.open-next/cloudflare/next-env.mjs");
for (const vars of Object.values(bundledEnv)) {
  for (const [name, value] of Object.entries(vars)) {
    assert(!value || !/(SECRET|TOKEN|PASSWORD|API_KEY|PRIVATE_KEY|STAGING_ADMIN_ID|ADMIN_USER_ID)/i.test(name),
      `Unexpected credential in packaged environment: ${name}. Rebuild without local secrets.`);
  }
}

const elements = (node, tag) => (node.childNodes ?? []).flatMap(child =>
  child.tagName && (!tag || child.tagName === tag) ? [child, ...elements(child, tag)] : elements(child, tag));
const attr = (node, name) => node.attrs.find(a => a.name === name)?.value;
const text = node => node.value ?? (node.childNodes ?? []).map(text).join("");
const links = node => elements(node, "a").map(link => attr(link, "href"));
function navigation(page, label, path) {
  const navs = elements(page, "nav").filter(nav => attr(nav, "aria-label") === label);
  assert.equal(navs.length, 1, `Expected one ${label} navigation on ${path}`);
  return links(navs[0]);
}

function checkPageLinks(page, path, pages) {
  const origin = "https://jacobbarkin.com";
  const fragments = [];
  for (const link of elements(page, "a")) {
    const href = attr(link, "href");
    if (!href) continue;
    const url = new URL(href, origin + path);
    if (url.protocol !== "http:" && url.protocol !== "https:") continue;
    if (url.origin === origin) {
      assert.notEqual(attr(link, "target"), "_blank", `Internal link opens a tab on ${path}: ${href}`);
      // Page numbers in PDF fragments are not HTML IDs.
      if (url.hash && pages.has(url.pathname)) fragments.push({ path, href, url });
      continue;
    }
    assert.equal(attr(link, "target"), "_blank", `External link replaces ${path}: ${href}`);
    const rel = (attr(link, "rel") ?? "").split(/\s+/);
    assert(rel.includes("noopener") && rel.includes("noreferrer"), `Missing link protections on ${path}: ${href}`);
  }
  return fragments;
}

function checkWorkSites(page, path) {
  for (const [article, site] of [
    ["/my-work/young-americans", "https://ya-game.jacobbarkin.com/"],
    ["/my-work/archive/eli-barkin", "https://elibarkin.com/"],
  ]) {
    if (path === "/my-work" || path === article) assert(links(page).includes(site), `Missing ${site} on ${path}`);
  }
}

// Use the rendered index as the source for each article's category, independent
// of the route resolver and structured data in the packaged app.
function checkWorkIndex(page, pages) {
  const sections = elements(page, "section");
  checkWorkSites(page, "/my-work");
  const titles = { featured: "Featured", "kent-denver": "Kent Denver", community: "Community", personal: "Personal", archive: "Archive" };
  const ids = Object.keys(titles);
  assert.deepEqual(navigation(page, "My Work categories", "/my-work"), [...ids, "github"].map(id => `#${id}`));
  assert.deepEqual(navigation(page, "Next stop", "/my-work"), ["/about"]);
  assert(!links(page).includes("/my-work/archive"), "Link directly to archived articles");
  assert(sections.some(section => attr(section, "id") === "github"), "Missing GitHub section");
  const articles = new Map();
  for (const [i, id] of ids.entries()) {
    const matches = sections.filter(section => attr(section, "id") === id);
    assert.equal(matches.length, 1, `Missing or duplicate section #${id}`);
    const [section] = matches;
    const entries = links(section).filter(link => link?.startsWith("/my-work/"));
    assert(entries.length, `No articles in #${id}`);
    if (id === "featured") {
      assert.equal(entries.length, 5);
      assert.equal(attr(section, "aria-label"), "Featured");
      assert.deepEqual(elements(section, "button").map(button => attr(button, "aria-label")),
        ["Previous featured item", "Next featured item"]);
    }
    const next = ids[i + 1] ? `/my-work#${ids[i + 1]}` : "/about";
    for (const path of entries) {
      assert(!articles.has(path), `Duplicate article in My Work: ${path}`);
      articles.set(path, { title: titles[id], href: `/my-work#${id}`, entries, next });
    }
  }
  assert.deepEqual([...articles.keys()].sort(), [...pages].filter(path => path.startsWith("/my-work/")).sort(),
    "My Work should link each article in the sitemap exactly once");
  return articles;
}

function checkWorkArticle(page, path, trail, headline, group) {
  checkWorkSites(page, path);
  assert(headline, `Missing article headline on ${path}`);
  assert.deepEqual(trail.map(({ name, item }) => [name, item]), [
    ["My Work", "https://jacobbarkin.com/my-work"],
    [group.title, "https://jacobbarkin.com" + group.href],
    [headline, "https://jacobbarkin.com" + path],
  ], `Wrong breadcrumb trail on ${path}`);
  assert.deepEqual(navigation(page, "Breadcrumb", path), ["/my-work", group.href]);
  const related = navigation(page, "Related work", path);
  assert(related.includes(group.href), `Missing category link on ${path}`);
  const siblings = related.filter(link => link !== group.href);
  assert.equal(new Set(related).size, related.length, `Duplicate related link on ${path}`);
  assert(siblings.length > 0 && siblings.length <= 2, `Expected one or two related articles on ${path}`);
  for (const link of siblings) assert(link !== path && group.entries.includes(link), `Unexpected related link on ${path}: ${link}`);
  assert.deepEqual(navigation(page, "Next stop", path), [group.next], `Wrong next stop on ${path}`);
}

async function checkWorker(port) {
  const origin = `http://127.0.0.1:${port}`;
  async function check(path, status = 200, options = {}) {
    const response = await fetch(origin + path, {
      ...options, redirect: "manual", signal: AbortSignal.timeout(15_000),
    });
    assert.equal(response.status, status, `${path} returned ${response.status}, expected ${status}`);
    return { headers: response.headers, body: await response.text() };
  }

  const health = JSON.parse((await check("/api/healthz")).body);
  assert.equal(health.status, "healthy");
  assert.equal(health.uptime, 0, "A new isolate should start its clock on the first probe");
  assert.match(health.version, /^[a-f0-9-]{36}$/i, "Worker version metadata is missing");
  assert.equal(health.checks.database.status, "ok");
  await check("/api/healthz", 200, { method: "HEAD" });
  await check("/api/healthz", 204, { method: "OPTIONS" });
  const json = body => ({
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  // Invalid input stops before email or storage. The rules lookup exercises
  // actual D1 tables in addition to the health endpoint's connection check.
  await check("/api/contact", 400, json({}));
  await check("/api/contact", 415, { method: "POST", body: "no form" });
  await check("/api/contact", 413, json({ message: "x".repeat(33_000) }));
  await check("/api/webhooks/resend", 401, json({}));
  const report = json({ page: "home", viewport: "small", metric: "LCP", value: 1500 });
  await check("/api/vitals", 403, report);
  report.headers.Origin = origin;
  report.headers["Sec-Fetch-Site"] = "cross-site";
  await check("/api/vitals", 403, report);
  report.headers["Sec-Fetch-Site"] = "same-origin";
  await check("/api/vitals", 204, report);
  await check("/api/vitals", 400, { ...report, body: JSON.stringify({ ...JSON.parse(report.body), url: "private" }) });
  await check("/api/vitals", 204, { ...report, headers: { ...report.headers, "Sec-GPC": "1" }, body: "invalid" });
  const cors = await check("/api/embed-analytics", 204, { method: "OPTIONS" });
  assert.equal(cors.headers.get("access-control-allow-origin"), "*");
  await check("/api/embed-analytics", 200, json({
    page_url: "https://example.test/portfolio", event_name: "impression",
  }));
  const analytics = await check("/api/embed-analytics", 307);
  assert(analytics.headers.has("location"), "Anonymous analytics read did not redirect");
  const rules = await check("/api/embed-rules/evaluate", 200, json({ url: "https://example.test/" }));
  assert.equal(JSON.parse(rules.body).matched, false);
  await check("/__scheduled");

  const { body: sitemap } = await check("/sitemap.xml");
  const locations = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), m => new URL(m[1]));
  const pages = new Set(locations.map(url => url.pathname));
  assert.equal(pages.size, locations.length, "Duplicate sitemap entry");
  for (const url of locations) assert.equal(url.href, "https://jacobbarkin.com" + url.pathname);
  assert(!pages.has("/my-work/archive"), "Redirected archive index is still in the sitemap");
  assert(![...pages].some(path => /^\/projects(?:\/|$)/.test(path)), "Legacy project URL in sitemap");
  assert.doesNotMatch(sitemap, /<loc>[^<]*#/);
  for (const path of ["/", "/about", "/writing", "/advocacy", "/my-work", "/contact"]) {
    assert(pages.has(path), `Missing sitemap entry for ${path}`);
  }
  const titles = new Set();
  const descriptions = new Set();
  const ids = new Map();
  const fragments = [];
  const asMarkdown = { headers: { Accept: "text/markdown, text/html;q=0.9, */*;q=0.8" } };
  let workArticles;
  for (const path of new Set(["/my-work", ...pages])) {
    const { body: html, headers } = await check(path);
    assert.match(headers.get("content-type") ?? "", /^text\/html/, `Browsers should get HTML for ${path}`);
    assert.match(headers.get("vary") ?? "", /(?:^|, *)accept(?:,|$)/i, `Missing Vary: Accept on ${path}`);
    const { body: markdown, headers: markdownHeaders } = await check(path, 200, asMarkdown);
    assert.equal(markdownHeaders.get("content-type"), "text/markdown; charset=utf-8", `No Markdown for ${path}`);
    assert.match(markdownHeaders.get("vary") ?? "", /(?:^|, *)accept(?:,|$)/i, `Missing Vary: Accept on ${path} as Markdown`);
    assert.doesNotMatch(markdownHeaders.get("x-robots-tag") ?? "", /noindex/, `${path} as Markdown is hidden from search`);
    assert.equal(markdownHeaders.get("etag"), null, `${path} as Markdown has the ETag of its HTML`);
    // Everything outside a code block should have turned into Markdown.
    const prose = markdown.replace(/^ *````\n.*?^ *````$/gms, "").replace(/`[^`]*`/g, "");
    assert(/^# \S/m.test(prose) && markdown.length > 300, `Missing Markdown content for ${path}`);
    assert.doesNotMatch(prose, /(?<!\\)<\/?[a-z]|\[\]\(|\bundefined\b/, `Leftover markup in the Markdown for ${path}`);
    assert.doesNotMatch(prose, /\(opens in a new tab\)/, `Browser instructions in Markdown on ${path}`);
    const page = parse(html);
    const headings = elements(page, "h1");
    assert.equal(headings.length, 1, `Expected a single page heading on ${path}`);
    assert.equal(elements(page, "main").length, 1, `Expected a single main landmark on ${path}`);
    // What search results, shared links and assistants read.
    const tags = new Map(elements(page, "meta").map(tag =>
      [attr(tag, "name") ?? attr(tag, "property"), attr(tag, "content")]));
    const meta = name => tags.get(name) ?? "";
    const title = elements(page, "title").map(text)[0];
    assert(title && !titles.has(title), `Missing or repeated title on ${path}: ${title}`);
    titles.add(title);
    assert(title.length <= 70, `Search results will cut off the title of ${path}: ${title}`);
    const description = meta("description");
    assert(!descriptions.has(description), `Duplicate description on ${path}`);
    descriptions.add(description);
    const { length } = description;
    assert(length >= 50 && length <= 165, `The description of ${path} has ${length} characters, expected 50 to 165`);
    const canonical = "https://jacobbarkin.com" + (path === "/" ? "" : path);
    const canonicals = elements(page, "link").filter(link => attr(link, "rel") === "canonical");
    assert.deepEqual(canonicals.map(link => attr(link, "href")), [canonical], `Wrong canonical address on ${path}`);
    assert.equal(meta("og:url"), canonical);
    assert.equal(meta("og:title"), title);
    assert.equal(meta("og:description"), description);
    assert.equal(meta("twitter:card"), "summary_large_image");
    assert(meta("og:image:alt"), `Missing social image alt on ${path}`);
    for (const key of ["title", "description", "image", "image:alt"]) {
      assert.equal(meta(`twitter:${key}`), meta(`og:${key}`), `Inconsistent social ${key} on ${path}`);
    }
    assert.equal(new URL(meta("og:image")).origin, "https://jacobbarkin.com");
    assert.doesNotMatch(meta("robots"), /noindex/, `${path} is in the sitemap but hidden from search`);
    assert.doesNotMatch(headers.get("x-robots-tag") ?? "", /noindex/i, `${path} is hidden from search by its headers`);
    const card = await check(new URL(meta("og:image")).pathname);
    assert.match(card.headers.get("content-type") ?? "", /image\/jpeg/, `Missing sharing image for ${path}`);
    const data = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].flatMap(match => JSON.parse(match[1])["@graph"]);
    assert(data.some(item => item["@type"] === "Person"), `Missing structured data on ${path}`);
    const pageIds = elements(page).map(node => attr(node, "id")).filter(Boolean);
    ids.set(path, new Set(pageIds));
    assert.equal(ids.get(path).size, pageIds.length, `Duplicate id on ${path}`);
    fragments.push(...checkPageLinks(page, path, pages));
    if (path === "/my-work") workArticles = checkWorkIndex(page, pages);
    if (/^\/(writing|my-work)\/|^\/public-transportation$/.test(path)) {
      assert.equal(meta("og:type"), "article", `Wrong sharing type on ${path}`);
      const article = data.find(item => ["Article", "NewsArticle", "ScholarlyArticle"].includes(item["@type"]));
      assert.equal(article?.url, canonical, `Wrong article URL on ${path}`);
      assert.equal(article.image, meta("og:image"), `Wrong article image on ${path}`);
      const trail = data.find(item => item["@type"] === "BreadcrumbList")?.itemListElement ?? [];
      assert.equal(trail.at(-1)?.item, "https://jacobbarkin.com" + path, `Wrong breadcrumb on ${path}`);
      if (path.startsWith("/my-work/")) {
        assert.equal(article["@type"], "Article");
        assert.equal(article.description, description);
        assert(meta("og:image:alt").includes(text(headings[0])), `Sharing card differs from heading on ${path}`);
        checkWorkArticle(page, path, trail, article.headline, workArticles.get(path));
        for (const button of elements(page, "button")) {
          if (attr(button, "aria-haspopup") !== "dialog") continue;
          for (const img of elements(button, "img")) {
            const src = attr(img, "src");
            assert(markdown.includes(`${src})`), `Missing screenshot in Markdown on ${path}: ${src}`);
          }
        }
      }
      for (const { item } of trail) assert(pages.has(new URL(item).pathname), `Broken breadcrumb ${item}`);
    }
    if (path === "/") {
      const policy = headers.get("content-security-policy") || "";
      assert.match(policy, /frame-ancestors 'self'/);
      assert.doesNotMatch(policy, /'unsafe-eval'|unpkg\.com|cdn\.jsdelivr\.net/);
      for (const ext of ["css", "js"]) {
        const asset = [...html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)]
          .find(match => match[1].split("?")[0].endsWith("." + ext));
        assert(asset, `Missing homepage ${ext} reference`);
        const file = await check(asset[1]);
        assert.match(file.headers.get("cache-control") ?? "", /immutable/);
        assert.match(file.headers.get("content-type") ?? "", ext === "css" ? /text\/css/ : /javascript/);
      }
    }
  }
  for (const { path, href, url } of fragments) {
    assert(ids.get(url.pathname).has(decodeURIComponent(url.hash.slice(1))), `Broken section link on ${path}: ${href}`);
  }
  const etag = (await check("/about")).headers.get("etag");
  assert(etag, "Missing ETag on /about");
  for (const [accept, type, options] of [
    ["text/html,application/xhtml+xml,*/*;q=0.8", "text/html"],
    ["*/*", "text/html"],
    ["text/html, text/markdown;q=0.5", "text/html"],
    ["text/markdown;q=0", "text/html"],
    ["text/*, text/markdown;q=0.5", "text/html"],
    ["*/*, text/markdown;q=0.5", "text/html"],
    ["text/html;q=0.1, */*, text/markdown;q=0.5", "text/markdown"],
    ["text/markdown, */*", "text/markdown"],
    ["TEXT/Markdown; charset=utf-8", "text/markdown"],
    ["text/markdown", "text/markdown", { method: "HEAD" }],
    // A cached copy of the HTML must not turn into a 304 for the Markdown.
    // Without its own Cache-Control, Node adds no-cache and Next never sends a 304.
    ["text/markdown", "text/markdown", { headers: { "If-None-Match": etag, "Cache-Control": "max-age=0" } }],
  ]) {
    const { headers } = await check("/about", 200, { ...options, headers: { ...options?.headers, Accept: accept } });
    assert(headers.get("content-type")?.startsWith(type), `Accept: ${accept} should return ${type}`);
  }
  for (const method of ["GET", "HEAD"]) {
    const { headers } = await check("/sign-in", 200, { ...asMarkdown, method });
    assert.match(headers.get("x-robots-tag") ?? "", /noindex/, `${method} /sign-in as Markdown lost its noindex`);
  }
  // Routes with their own HEAD handler keep it.
  const probe = await check("/api/healthz", 200, { ...asMarkdown, method: "HEAD" });
  assert.equal(probe.headers.get("content-type"), (await check("/api/healthz", 200, { method: "HEAD" })).headers.get("content-type"));
  assert.match((await check("/smoke-missing-page", 404, asMarkdown)).headers.get("content-type") ?? "", /^text\/markdown/);
  assert.match((await check("/api/healthz", 200, asMarkdown)).headers.get("content-type") ?? "", /json/);
  const robots = (await check("/robots.txt")).body;
  assert.match(robots, /^User-Agent: \*\n(?:.+\n)*Content-Signal: ai-train=no, search=yes, ai-input=yes$/m);
  assert.match(robots, /^Sitemap: https:\/\/jacobbarkin\.com\/sitemap\.xml$/m);
  for (const path of ["/embed/credit.js", "/embed/credit.v3.js"]) {
    const script = await check(path);
    assert.match(script.headers.get("cache-control") ?? "", /max-age=300,/);
    assert.match(script.headers.get("content-type") ?? "", /javascript/);
  }
  for (const path of ["/embed/debug", "/embed/smoke.html", "/embed/INSTRUCTIONS.md"]) await check(path, 404);
  await check("/photos/biking.webp", 404);
  await check("/photos/display/biking.webp");
  await check("/photos/display/mobile/jacob.webp");
  const manifest = JSON.parse((await check("/manifest.webmanifest")).body);
  assert(manifest.shortcuts.some(({ name, url }) => name === "My Work" && url === "/my-work"));
  for (const shortcut of manifest.shortcuts) {
    assert(pages.has(shortcut.url), `Invalid installed shortcut ${shortcut.url}`);
  }
  const { body: summary } = await check("/llms.txt");
  assert.match(summary, /^## My Work$/m);
  for (const [path, { title }] of workArticles) {
    const category = summary.split(`### ${title}\n`)[1]?.split("\n##")[0];
    assert(category?.includes(`(https://jacobbarkin.com${path})`), `Missing ${path} under ${title} in llms.txt`);
  }
  // Check both Markdown links and bare URLs against the canonical sitemap.
  for (const [href] of summary.matchAll(/https?:\/\/[^\s)]+/g)) {
    const url = new URL(href);
    if (url.hostname !== "jacobbarkin.com") continue;
    assert.equal(url.origin, "https://jacobbarkin.com");
    assert(pages.has(url.pathname), `llms.txt links to ${href}, which is not in the sitemap`);
  }
  for (const [file, entry] of [
    ["/writing/postwar-gaza.pdf", "/writing/postwar-gaza"],
    ["/writing/airline-deregulation.pdf", "/writing/airline-deregulation"],
    ["/my-work/emergency/poster.pdf", "/my-work/emergency"],
  ]) {
    const { headers } = await check(file);
    assert.equal(headers.get("link"), `<https://jacobbarkin.com${entry}>; rel="canonical"`);
  }
  for (const [from, to] of [
    ["/index.html", "/"], ["/about.html", "/about"], ["/macos-apple-tv.html", "/my-work/archive/macos-apple-tv"],
    ["/project-details.html", "/my-work"], ["/writing/public-transportation", "/public-transportation"],
    ["/projects", "/my-work"], ["/projects.html", "/my-work"],
    ["/projects/archive", "/my-work#archive"], ["/my-work/archive", "/my-work#archive"],
    ["/projects/kenzis", "/my-work/kenzis"], ["/projects/archive/eli-barkin", "/my-work/archive/eli-barkin"],
    ["/projects/i2-checkout", "/my-work/cafe-checkout"], ["/projects/kent-denver-emergency", "/my-work/emergency"],
  ]) {
    const { headers } = await check(from, 308);
    const target = new URL(headers.get("location"), origin);
    assert.equal(target.pathname + target.hash, to, `Wrong redirect for ${from}`);
    assert(pages.has(target.pathname), `Redirect for ${from} should land on a canonical page`);
  }
  for (const [from, to, type] of [
    ["/projects/kent-denver-emergency/poster.pdf", "/my-work/emergency/poster.pdf", "application/pdf"],
    ["/projects/portfolio-website/train-projects.webp", "/my-work/portfolio-website/train-work.webp", "image/webp"],
    ["/images/social/projects/archive.jpg", "/images/social/my-work.jpg", "image/jpeg"],
    ["/projects/cards/i2-checkout.webp", "/my-work/cards/cafe-checkout.webp", "image/webp"],
    ["/projects/cards/mobile/kent-denver-emergency.webp", "/my-work/cards/mobile/emergency.webp", "image/webp"],
    ["/images/social/projects/i2-checkout.jpg", "/images/social/my-work/cafe-checkout.jpg", "image/jpeg"],
  ]) {
    const { headers } = await check(from, 308);
    assert.equal(new URL(headers.get("location"), origin).pathname, to, `Wrong asset redirect for ${from}`);
    const asset = await check(to, 200, { method: "HEAD" });
    assert(asset.headers.get("content-type")?.startsWith(type), `Missing ${type} for ${from}`);
  }
  await check("/smoke-missing-page", 404);
  for (const slug of ["macos-apple-tv", "raspberry-pi-homelab", "macbook-pro-opencore", "portfolio-website"]) {
    const { headers } = await check(`/${slug}`, 308);
    assert.equal(new URL(headers.get("location"), origin).pathname, `/my-work/archive/${slug}`);
  }
  // Clerk returns to redirect_url after signing in.
  for (const path of ["/admin", "/embed", "/signatures", "/signatures/kent-denver/html"]) {
    assert(!pages.has(path), `${path} is private but in the sitemap`);
    for (const headers of [{ "Sec-Fetch-Dest": "document" }, asMarkdown.headers]) {
      const { headers: sent } = await check(path, 307, { headers });
      const back = new URL(sent.get("location")).searchParams.get("redirect_url");
      assert.equal(back && new URL(back).pathname, path, `Signing in from ${path} should lead back to it`);
    }
  }
  console.log(`Verified ${pages.size} pages, assets, local D1, scheduled rollup, API validation, 404 and sign-in redirects.`);
}

// Isolate Wrangler's config directory, home, local bindings and secret files.
const cwd = mkdtempSync(join(tmpdir(), "portfolio-worker-"));
const env = { PATH: process.env.PATH, HOME: cwd, WRANGLER_SEND_METRICS: "false", CI: "true" };
const local = ["--local", "--persist-to", join(cwd, "state")];
let worker;
let stopping = false;
function stop() {
  stopping = true;
  worker.kill("SIGTERM");
}
try {
  copyFileSync(join(root, "wrangler.jsonc"), join(cwd, "wrangler.jsonc"));
  for (const dir of [".open-next", "worker", "node_modules", "src"]) {
    symlinkSync(join(root, dir), join(cwd, dir), "dir");
  }
  // Clerk checks for a secret even for anonymous redirects. No sign-in is performed.
  writeFileSync(join(cwd, ".dev.vars"), "CLERK_SECRET_KEY=local-smoke-test\n");
  execFileSync(process.execPath, [wrangler, "d1", "execute", "DB", ...local,
    "--yes", "--file", "src/lib/db/schema.sql"], { cwd, env, timeout: 45_000, stdio: ["ignore", "ignore", "inherit"] });

  worker = fork(wrangler, ["dev", ...local, "--test-scheduled", "--ip", "127.0.0.1",
    "--port", String(requestedPort), "--inspector-port", "0", "--log-level", "error"], { cwd, env });
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
  // Use Wrangler's IPC event so concurrent jobs can request an ephemeral port.
  const ready = once(worker, "message", { signal: AbortSignal.timeout(45_000) });
  const exited = once(worker, "exit");
  const [message] = await Promise.race([ready, exited]);
  assert.equal(typeof message, "string", "Wrangler exited before startup");
  const { event, port } = JSON.parse(message);
  assert.equal(event, "DEV_SERVER_READY");
  assert(Number.isInteger(port) && port > 0);
  if (serve) assert.equal(port, requestedPort, "Requested port is unavailable");
  await checkWorker(port);
  if (serve) {
    console.log(`Worker ready at http://127.0.0.1:${port}`);
    await exited;
    assert(stopping, "Wrangler exited unexpectedly");
  }
} finally {
  if (worker && worker.exitCode === null && worker.signalCode === null) {
    stop();
    const timeout = setTimeout(() => worker.kill("SIGKILL"), 10_000).unref();
    await once(worker, "exit");
    clearTimeout(timeout);
  }
  rmSync(cwd, { force: true, recursive: true, maxRetries: 3 });
}
