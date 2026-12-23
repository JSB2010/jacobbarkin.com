// Test the same packaged Worker as the smoke checks. Keep reports local.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";

const origin = "http://127.0.0.1:" + (process.env.PORT || "8793");
const dir = ".lighthouseci";
mkdirSync(dir, { recursive: true });
const budgets = { accessibility: 95, "best-practices": 90, seo: 90 };
const categories = ["performance", ...Object.keys(budgets)];
const profiles = [];
for (const path of ["/", "/projects", "/writing", "/contact"]) {
  for (const mode of ["mobile", "desktop"]) {
    const repeat = mode === "mobile" && (path === "/" || path === "/projects");
    const prefix = dir + "/" + (path.slice(1) || "home") + "-" + mode;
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
  const prefix = mode === "mobile" ? "/photos/display/mobile/" : "/photos/display/";
  const expected = ["snow", "train", "jacob"].map(name => prefix + name + ".webp");
  if (photos.length !== 4 || !expected.every(path => photos.includes(path)) ||
      !["station", "dusk"].some(name => photos.includes(prefix + name + ".webp"))) {
    console.error(label, "unexpected homepage photo transfers", photos);
    process.exitCode = 1;
  }
  if (paths.filter(path => path === "/icon.png").length > 1) {
    console.error(label, "downloaded the app icon twice");
    process.exitCode = 1;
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
  if (path === "/") checkHomeAssets(report, mode, label);
  const metrics = {
    benchmark: report.environment.benchmarkIndex,
    bytes: report.audits["total-byte-weight"].numericValue,
    LCP_ms: report.audits["largest-contentful-paint"].numericValue,
    TBT_ms: report.audits["total-blocking-time"].numericValue,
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
