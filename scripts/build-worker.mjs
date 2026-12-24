import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, renameSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "..");
// OpenNext turns .env files (including .env.local) into a JS module. Never
// bundle local credentials or temporarily rename a developer's working files.
// Clean CI checkouts build in place so Next and Workers Builds can reuse caches.
const isolate = readdirSync(root).some(name =>
  /^(?:\.env|\.dev\.vars)(?:\.|$)/.test(name) && !name.endsWith(".example"));
const cwd = isolate ? mkdtempSync(join(tmpdir(), "portfolio-build-")) : root;
const output = join(cwd, ".open-next");
try {
  if (isolate) {
    for (const file of [
      "src", "public", "scripts", "worker", "package.json", "bun.lock",
      "next.config.mjs", "tsconfig.json", "postcss.config.mjs",
      "tailwind.config.js", "open-next.config.ts", "wrangler.jsonc",
    ]) {
      cpSync(join(root, file), join(cwd, file), { recursive: true });
    }
  }

  // Bun also reads local dotenv files before starting package scripts.
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) =>
    !/(?:SECRET|TOKEN|PASSWORD|PRIVATE_KEY|API_KEY|^NEXT_DEV_|^LOCAL_D1_|^(?:DEPLOYMENT_ENV|ADMIN_USER_ID|STAGING_ADMIN_ID|CONTACT_MAIL_SOURCE|ADMIN_EMAIL|SITE_URL|CLERK_PUBLISHABLE_KEY|NEXT_PUBLIC_CLERK_.*)$)/i.test(key)));
  env.NODE_ENV = "production";
  env.PWD = cwd;
  if (isolate) {
    // Install from the frozen lock and Bun's cache. Next excludes symlinked
    // node_modules outside the app root from the standalone Worker.
    execFileSync("bun", ["install", "--frozen-lockfile", "--ignore-scripts"], {
      cwd, env: { ...env, NODE_ENV: "development" }, stdio: "inherit",
    });
  }
  execFileSync(join(cwd, "node_modules/.bin/opennextjs-cloudflare"), ["build"], {
    cwd, env, stdio: "inherit",
  });

  const bundled = await import(pathToFileURL(join(output, "cloudflare/next-env.mjs")).href);
  if (Object.values(bundled).some(vars => Object.keys(vars).length)) {
    throw new Error("Unexpected .env values in the Worker. Use Cloudflare runtime bindings.");
  }
  if (isolate) {
    const target = join(root, ".open-next");
    rmSync(target, { recursive: true, force: true });
    try {
      renameSync(output, target);
    } catch (error) {
      if (error.code !== "EXDEV") throw error;
      cpSync(output, target, { recursive: true, verbatimSymlinks: true });
    }
  }
} finally {
  if (isolate) rmSync(cwd, { force: true, recursive: true, maxRetries: 3 });
}
