// Test the same packaged Worker as the smoke checks. Keep reports local.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";

const origin = "http://127.0.0.1:" + (process.env.PORT || "8793");
const dir = ".lighthouseci";
mkdirSync(dir, { recursive: true });
const budgets = { performance: 0.8, accessibility: 0.95, "best-practices": 0.9, seo: 0.9 };

function measure(path, mode, run) {
  const file = dir + "/" + (path.slice(1) || "home") + "-" + mode + "-" + run + ".json";
  execFileSync("bunx", [
    "lighthouse@13.9.1", origin + path, "--quiet", "--output=json", "--output-path=" + file,
    "--only-categories=" + Object.keys(budgets).join(","),
    "--chrome-flags=--headless" + (process.env.GITHUB_ACTIONS ? " --no-sandbox" : ""),
    ...(mode === "desktop" ? ["--preset=desktop"] : []),
  ], { stdio: "inherit", timeout: 120_000 });
  const report = JSON.parse(readFileSync(file, "utf8"));
  if (report.runtimeError) throw new Error(report.runtimeError.message);
  const issues = report.audits["inspector-issues"]?.details?.items ?? [];
  if (issues.some(issue => issue.issueType === "Content security policy")) {
    console.error(path, mode, "triggered a browser content security policy violation");
    process.exitCode = 1;
  }
  for (const [category, min] of Object.entries(budgets)) {
    const score = report.categories[category].score;
    if (!Number.isFinite(score)) throw new Error("Missing score for " + category);
    console.log(path, mode, category, Math.round(score * 100));
    if (category !== "performance" && score < min) {
      console.error(path, mode, category, "below minimum", min);
      process.exitCode = 1;
    }
  }
  return report.categories.performance.score;
}

for (const path of ["/", "/projects", "/writing", "/contact"]) {
  for (const mode of ["mobile", "desktop"]) {
    const first = measure(path, mode, 1);
    // Guard against a slow runner. Only performance uses a median confirmation.
    if (first < budgets.performance) {
      const scores = [first, measure(path, mode, 2), measure(path, mode, 3)];
      if (scores.sort((a, b) => a - b)[1] < budgets.performance) {
        console.error(path, mode, "median performance below minimum", budgets.performance);
        process.exitCode = 1;
      }
    }
  }
}
