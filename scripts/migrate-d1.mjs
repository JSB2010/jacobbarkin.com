#!/usr/bin/env node
// Fresh Wrangler state uses the complete schema. For hosted databases apply
// only the reviewed, additive release migration. Never rebuild history here.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { checkTarget } from "./check-d1-target.mjs";

const root = resolve(import.meta.dirname, "..");
const target = process.argv[2];
assert(process.argv.length === 3 && ["local", "staging", "production"].includes(target),
  "Usage: bun run d1:migrate local|staging|production. See docs/architecture/DATABASE.md before remote changes.");

function wrangler(command, ...args) {
  return execFileSync(process.execPath, [
    "node_modules/wrangler/bin/wrangler.js", "d1", command, "DB", ...args,
  ], { cwd: root, encoding: "utf8", stdio: command === "info" ? ["ignore", "pipe", "inherit"] : "inherit" });
}

if (target === "local") {
  wrangler("execute", "--local", "--config", "wrangler.jsonc", "--file", "src/lib/db/schema.sql");
} else {
  const { config, name } = checkTarget(target);
  const info = JSON.parse(wrangler("info", "--config", config, "--json"));
  checkTarget(target, info);
  console.log(`Verified ${target} database ${name}. Applying the contact notification migration only.`);
  wrangler("execute", "--remote", "--config", config, "--file", "migrations/2026-12-23-contact-notifications.sql");
}
