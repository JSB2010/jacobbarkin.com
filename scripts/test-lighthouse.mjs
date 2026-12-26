// Test the same packaged Worker as the smoke checks. Keep reports local.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";

const origin = "http://127.0.0.1:" + (process.env.PORT || "8793");
const dir = ".lighthouseci";
mkdirSync(dir, { recursive: true });
const budgets = { accessibility: 95, "best-practices": 90, seo: 90 };
const categories = ["performance", ...Object.keys(budgets)];
const profiles = [];
const paths = new Set(["/", "/my-work", "/writing", "/contact"]);
if (process.argv.includes("--all")) {
  const response = await fetch(origin + "/sitemap.xml", { redirect: "error", signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error("Sitemap returned " + response.status);
  const xml = await response.text();
  // Use only local routes. Never fetch the production URLs in the sitemap.
  for (const [, location] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const { pathname } = new URL(location);
    if (pathname !== "/" && !/^(\/[a-z0-9-]+)+$/.test(pathname)) throw new Error("Unexpected route " + pathname);
    paths.add(pathname);
  }
  if (!paths.has("/sitemap")) throw new Error("Missing HTML sitemap in the route list");
}
for (const path of paths) {
  for (const mode of ["mobile", "desktop"]) {
    const repeat = mode === "mobile" && (path === "/" || path === "/my-work");
    const prefix = dir + "/" + (path.slice(1).replaceAll("/", "--") || "home") + "-" + mode;
    profiles.push({ path, mode, prefix, repeat, minimum: repeat ? 90 : 80, samples: [] });
    // Remove only this script's reports, including the old unnumbered format.
    for (const suffix of ["", "-1", "-2", "-3"]) {
      rmSync(prefix + suffix + ".json", { force: true });
    }
  }
}

function logMetrics(label, metrics) {
  console.log(label, Object.entries(metrics).map(([key, value]) => key + "=" + value).join(" "));
}

// Check transfers, not request count. Chrome can reuse a cached tab icon
// when reading the manifest and still emit a zero-byte network entry.
function checkHomeAssets(report, mode, label) {
  const paths = report.audits["network-requests"].details.items
    .filter(item => item.transferSize > 0)
    .map(item => new URL(item.url).pathname);
  const photos = paths.filter(path => path.startsWith("/photos/display/"));
  // The hero is drawn in code, so the portrait is the only photo.
  const portrait = (mode === "mobile" ? "/photos/display/mobile/" : "/photos/display/") + "jacob.webp";
  if (photos.length !== 1 || photos[0] !== portrait) {
    console.error(label, "unexpected homepage photo transfers", photos);
    process.exitCode = 1;
  }
  if (paths.filter(path => path === "/icon.png").length > 1) {
    console.error(label, "downloaded the app icon twice");
    process.exitCode = 1;
  }
}

// A closed viewer must not undo the transfer savings from a responsive preview.
function checkWorkAssets(report, path, label) {
  const images = report.audits["network-requests"].details.items
    .filter(item => item.transferSize > 0 && item.resourceType === "Image")
    .map(item => new URL(item.url).pathname);
  if (path === "/my-work" && !images.some(src => src.startsWith("/my-work/cards/mobile/"))) {
    throw new Error(label + " missing the mobile featured image");
  }
  for (const src of images) {
    const original = src.replace(/^\/my-work\/(cards\/)?(?:small|mobile)\//, "/my-work/$1");
    if (original !== src && images.includes(original)) {
      throw new Error(label + " downloaded both preview and original " + original);
    }
  }
}

function measure({ path, mode, prefix }, run) {
  const file = prefix + "-" + run + ".json";
  const label = `${path} ${mode} run ${run}`;
  execFileSync("bunx", [
    "lighthouse@13.9.1", origin + path, "--quiet", "--output=json", "--output-path=" + file,
    "--only-categories=" + categories.join(","),
    "--chrome-flags=--headless" + (process.env.GITHUB_ACTIONS ? " --no-sandbox" : ""),
    ...(mode === "desktop" ? ["--preset=desktop"] : []),
  ], { stdio: "inherit", timeout: 120_000 });
  const report = JSON.parse(readFileSync(file, "utf8"));
  if (report.runtimeError) throw new Error(report.runtimeError.message);
  if (report.finalDisplayedUrl !== origin + path || report.audits["http-status-code"].score !== 1) {
    throw new Error(label + " did not load the expected page");
  }
  if (path === "/") checkHomeAssets(report, mode, label);
  if (mode === "mobile" && path.startsWith("/my-work")) checkWorkAssets(report, path, label);
  const metrics = {
    benchmark: report.environment.benchmarkIndex,
    bytes: report.audits["total-byte-weight"].numericValue,
    LCP_ms: report.audits["largest-contentful-paint"].numericValue,
    TBT_ms: report.audits["total-blocking-time"].numericValue,
    CLS: report.audits["cumulative-layout-shift"].numericValue,
  };
  for (const category of categories) {
    const score = report.categories[category].score;
    if (!Number.isFinite(score)) throw new Error(label + " missing score for " + category);
    metrics[category] = score * 100;
  }
  for (const [key, value] of Object.entries(metrics)) {
    if (!Number.isFinite(value)) throw new Error(label + " missing " + key);
  }
  logMetrics(label, metrics);
  const issues = report.audits["inspector-issues"].details.items;
  if (issues.some(issue => issue.issueType === "Content security policy")) {
    console.error(label, "triggered a browser content security policy violation");
    process.exitCode = 1;
  }
  for (const [category, min] of Object.entries(budgets)) {
    if (metrics[category] < min) {
      console.error(label, category, "below minimum", min);
      process.exitCode = 1;
    }
  }
  return metrics;
}

// Interleave serial samples to spread transient runner load across profiles.
for (const run of [1, 2, 3]) {
  for (const profile of profiles) {
    if (run === 1 || profile.repeat || profile.samples[0].performance < profile.minimum) {
      profile.samples.push(measure(profile, run));
    }
  }
}

console.log("Lighthouse medians by metric");
for (const { path, mode, samples, minimum } of profiles) {
  const medians = {};
  for (const key of Object.keys(samples[0])) {
    const values = samples.map(sample => sample[key]).sort((a, b) => a - b);
    medians[key] = values[Math.floor(values.length / 2)];
  }
  logMetrics(`${path} ${mode} n=${samples.length} minimumPerformance=${minimum}`, medians);
  if (medians.performance < minimum) {
    console.error(path, mode, "median performance below minimum", minimum);
    process.exitCode = 1;
  }
}
