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
  const pages = new Set(Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), m => new URL(m[1]).pathname));
  for (const path of ["/", "/about", "/writing", "/advocacy", "/projects", "/contact"]) {
    assert(pages.has(path), `Missing sitemap entry for ${path}`);
  }
  const titles = new Set();
  const asMarkdown = { headers: { Accept: "text/markdown, text/html;q=0.9, */*;q=0.8" } };
  for (const path of pages) {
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
    assert(/<h1\b/.test(html) && html.includes("<main"), `Missing page content for ${path}`);
    // What search results, shared links and assistants read.
    const meta = name => html.match(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`))?.[1] ?? "";
    const title = html.match(/<title>([^<]+)/)?.[1];
    assert(title && !titles.has(title), `Missing or repeated title on ${path}: ${title}`);
    titles.add(title);
    assert(title.length <= 70, `Search results will cut off the title of ${path}: ${title}`);
    const { length } = meta("description");
    assert(length >= 50 && length <= 165, `The description of ${path} has ${length} characters, expected 50 to 165`);
    assert(html.includes(`<link rel="canonical" href="https://jacobbarkin.com${path === "/" ? "" : path}"`), `Wrong canonical address on ${path}`);
    assert.doesNotMatch(meta("robots"), /noindex/, `${path} is in the sitemap but hidden from search`);
    const card = await check(new URL(meta("og:image")).pathname);
    assert.match(card.headers.get("content-type") ?? "", /image\/jpeg/, `Missing sharing image for ${path}`);
    const data = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].flatMap(match => JSON.parse(match[1])["@graph"]);
    assert(data.some(item => item["@type"] === "Person"), `Missing structured data on ${path}`);
    if (/^\/(writing|projects|projects\/archive)\/(?!archive$)|^\/public-transportation$/.test(path)) {
      const trail = data.find(item => item["@type"] === "BreadcrumbList")?.itemListElement ?? [];
      assert.equal(trail.at(-1)?.item, "https://jacobbarkin.com" + path, `Wrong breadcrumb on ${path}`);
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
  assert.match((await check("/robots.txt")).body, /^User-Agent: \*\n(?:.+\n)*Content-Signal: ai-train=no, search=yes, ai-input=yes$/m);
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
  for (const shortcut of manifest.shortcuts) {
    assert(pages.has(shortcut.url), `Invalid installed shortcut ${shortcut.url}`);
  }
  const { body: summary } = await check("/llms.txt");
  for (const [, path] of summary.matchAll(/\]\(https:\/\/jacobbarkin\.com([^)]*)\)/g)) {
    assert(pages.has(path), `llms.txt links to ${path}, which is not in the sitemap`);
  }
  for (const slug of ["postwar-gaza", "airline-deregulation"]) {
    const { headers } = await check(`/writing/${slug}.pdf`);
    assert.equal(headers.get("link"), `<https://jacobbarkin.com/writing/${slug}>; rel="canonical"`);
  }
  for (const [from, to] of [
    ["/index.html", "/"], ["/about.html", "/about"], ["/macos-apple-tv.html", "/projects/archive/macos-apple-tv"],
    ["/project-details.html", "/projects"], ["/writing/public-transportation", "/public-transportation"],
  ]) {
    const { headers } = await check(from, 308);
    assert.equal(new URL(headers.get("location"), origin).pathname, to);
  }
  await check("/smoke-missing-page", 404);
  for (const slug of ["macos-apple-tv", "raspberry-pi-homelab", "macbook-pro-opencore", "portfolio-website"]) {
    const { headers } = await check(`/${slug}`, 308);
    assert.equal(new URL(headers.get("location"), origin).pathname, `/projects/archive/${slug}`);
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
