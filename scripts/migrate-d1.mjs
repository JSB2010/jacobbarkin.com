#!/usr/bin/env node
// Fresh Wrangler state uses the complete schema. For hosted databases apply
// only the reviewed, additive release migration. Never rebuild history here.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { checkTarget } from "./check-d1-target.mjs";

const root = resolve(import.meta.dirname, "..");

function wrangler(command, database, ...args) {
  return execFileSync(process.execPath, [
    "node_modules/wrangler/bin/wrangler.js", "d1", command, database, ...args,
  ], { cwd: root, encoding: "utf8", stdio: command === "info" ? ["ignore", "pipe", "inherit"] : "inherit" });
}

export function migrateHosted(target, run) {
  // Wrangler resolves the binding name DB against production even for a Worker Preview.
  const { config, uuid } = checkTarget(target);
  const info = JSON.parse(run("info", uuid, "--config", config, "--json"));
  checkTarget(target, info);
  // Use D1's query endpoint for these two statements. Wrangler's remote
  // --file mode uses bulk import, which can interrupt application queries.
  const sql = readFileSync(resolve(root, "migrations/2026-12-23-contact-notifications.sql"), "utf8");
  // Keep the leading SQL comment from being parsed as a CLI option.
  run("execute", uuid, "--remote", "--config", config, `--command=${sql}`);
}

if (process.argv[1] === import.meta.filename) {
  const target = process.argv[2];
  assert(process.argv.length === 3 && ["local", "staging", "production"].includes(target),
    "Usage: bun run d1:migrate local|staging|production. See docs/architecture/DATABASE.md before remote changes.");
  if (target === "local") {
    wrangler("execute", "DB", "--local", "--config", "wrangler.jsonc", "--file", "src/lib/db/schema.sql");
  } else {
    migrateHosted(target, wrangler);
  }
}
