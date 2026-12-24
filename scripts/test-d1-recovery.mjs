#!/usr/bin/env node

// Rehearse a full SQL backup and restore with the installed Wrangler. Nothing
// in this script accepts a database name, a snapshot path or a remote flag.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { checkTarget } from "./check-d1-target.mjs";
import { migrateHosted } from "./migrate-d1.mjs";

assert.equal(process.argv.length, 2, "Recovery rehearsal is local only and takes no arguments.");
const production = checkTarget("production");
const staging = checkTarget("staging");
assert.notEqual(staging.uuid, production.uuid);
// Capture the planned hosted commands in memory. Never invoke the CLI for these.
for (const [label, target, other] of [["staging", staging, production], ["production", production, staging]]) {
  const calls = [];
  const simulate = metadata => migrateHosted(label, (...args) => {
    calls.push(args);
    return JSON.stringify(metadata);
  });
  const lookup = ["info", target.uuid, "--config", "wrangler.jsonc", "--json"];
  for (const mismatch of [{ ...target, uuid: other.uuid }, { ...target, name: other.name }]) {
    assert.throws(() => simulate(mismatch), /metadata/);
    assert.deepEqual(calls, [lookup], "Unexpected migration after a database mismatch.");
    calls.length = 0;
  }
  simulate(target);
  assert.deepEqual(calls, [lookup, [
    "execute", target.uuid, "--remote", "--config", "wrangler.jsonc",
    "--file", "migrations/2026-12-23-contact-notifications.sql",
  ]]);
}

const root = resolve(import.meta.dirname, "..");
const wrangler = join(root, "node_modules/wrangler/bin/wrangler.js");
const schema = readFileSync(join(root, "src/lib/db/schema.sql"), "utf8");
const migration = readFileSync(join(root, "migrations/2026-12-23-contact-notifications.sql"), "utf8");
assert(schema.includes(migration.trim()), "Notification migration must match the bootstrap schema.");
for (const args of [[], ["--remote"], ["production", "--local"], ["prod"]]) {
  assert.throws(() => execFileSync(process.execPath, ["scripts/migrate-d1.mjs", ...args], {
    cwd: root, stdio: "pipe", env: { PATH: process.env.PATH, HOME: "/nonexistent", CI: "true" },
  }), /Usage: bun run d1:migrate/);
}
const stamp = "'2026-01-02T03:04:05.000Z'";
// Include queue state, a confirmed delivery, escaped text and a composite key.
const fixtures = {
  contact_submissions: `(id, name, email, message) VALUES
    ('one', 'Test A', 'a@example.test', 'Someone''s question — 你好'),
    ('two', 'Test B', 'b@example.test', 'Already sent')`,
  contact_notifications: `(submission_id, status, message_id, attempts, next_attempt_at, created_at, updated_at) VALUES
    ('one', 'pending', NULL, 0, ${stamp}, ${stamp}, ${stamp}),
    ('two', 'delivered', 'test-message', 1, NULL, ${stamp}, ${stamp})`,
  embed_analytics: "(id, page_url) VALUES ('analytics', 'https://example.test/')",
  embed_heartbeat: "(id, page_url) VALUES ('heartbeat', 'https://example.test/')",
  embed_sites: `(page_host, first_seen, last_seen) VALUES ('example.test', ${stamp}, ${stamp})`,
  embed_installations: `(installation_id, page_host, first_seen, last_seen, label, environment, notes)
    VALUES ('test', 'example.test', ${stamp}, ${stamp}, 'Saved label', 'staging', 'Keep these notes')`,
  embed_events: `(id, installation_id, session_id, page_view_id, page_url, event_name, event_type)
    VALUES ('event', 'test', 'session', 'page', 'https://example.test/', 'impression', 'impression')`,
  embed_templates: "(id, name, category) VALUES ('template', 'Example', 'sample')",
  embed_rules: "(id, name, template_id) VALUES ('rule', 'Test rule', 'template')",
  embed_daily_metrics: "(metric_date, installation_id, impressions) VALUES ('2026-01-02', 'test', 1)",
  embed_custom_content: "(id, url_pattern, content_html) VALUES ('content', 'example.test', '<p>Example</p>')",
};
const tables = Object.keys(fixtures);
const cwd = mkdtempSync(join(tmpdir(), "portfolio-d1-"));

function local(command, binding, ...args) {
  return execFileSync(process.execPath, [wrangler, "d1", command, binding, "--local", ...args], {
    cwd, encoding: "utf8", timeout: 45_000,
    env: { PATH: process.env.PATH, HOME: cwd, CI: "true", WRANGLER_SEND_METRICS: "false", WRANGLER_HIDE_BANNER: "true" },
  });
}

function query(binding, sql) {
  const rows = JSON.parse(local("execute", binding, "--json", "--command", sql));
  assert(rows.every(row => row.success), "Local D1 query failed");
  return rows.map(row => row.results);
}

function snapshot(binding) {
  const [integrity, violations, objects, ...records] = query(binding, [
    "PRAGMA quick_check",
    "PRAGMA foreign_key_check",
    "SELECT type, name, sql FROM sqlite_master WHERE name NOT GLOB 'sqlite_*' AND name NOT GLOB '_cf_*' ORDER BY type, name",
    ...tables.map(table => `SELECT * FROM ${table} ORDER BY 1`),
  ].join("; "));
  assert.deepEqual(integrity, [{ quick_check: "ok" }]);
  assert.deepEqual(violations, []);
  assert.deepEqual(objects.filter(row => row.type === "table").map(row => row.name),
    [...tables].sort(), "Add a recovery fixture for each new table.");
  assert.equal(records.length, tables.length);
  assert(records.every(rows => rows.length > 0), "Expected a row in every table.");
  return { objects, records };
}

function checkSnapshotRefresh() {
  const dir = mkdtempSync(join(cwd, "snapshot-"));
  mkdirSync(join(dir, "src/lib/db"), { recursive: true });
  writeFileSync(join(dir, "src/lib/db/schema.sql"), schema);
  // The fake CLI is the only executable on PATH. Never inherit provider credentials.
  writeFileSync(join(dir, "bunx"), `#!/bin/sh
while [ "$#" -gt 1 ] && [ "$1" != "--output" ]; do shift; done
[ "$1" = "--output" ] || exit 2
printf '%s' "$SQL" > "$2" || exit 3
exit "$EXIT_CODE"
`, { mode: 0o700 });
  const refresh = (SQL, EXIT_CODE = "0") => execFileSync(process.execPath, [
    join(root, "scripts/sync-d1-from-remote.mjs"),
  ], { cwd: dir, env: { PATH: dir, HOME: dir, D1_DATABASE_NAME: "fixture", SQL, EXIT_CODE }, stdio: "pipe" });
  const state = join(dir, ".wrangler");
  const sql = join(state, "remote-d1.sql");
  const db = join(state, "local-d1.sqlite");
  const verifyClean = () => assert.deepEqual(readdirSync(state).sort(), ["local-d1.sqlite", "remote-d1.sql"]);
  const seed = `INSERT INTO embed_sites ${fixtures.embed_sites};`;
  refresh(seed);
  const prior = readFileSync(db);
  for (const [invalid, code] of [["SELECT 1;", "1"], ["INVALID SQL"], ["BEGIN;"]]) {
    assert.throws(() => refresh(invalid, code));
    assert.equal(readFileSync(sql, "utf8"), seed);
    assert.deepEqual(readFileSync(db), prior);
    verifyClean();
  }
  const updated = seed.replace("example.test", "updated.test");
  refresh(updated);
  assert.equal(readFileSync(sql, "utf8"), updated);
  for (const file of [sql, db]) assert.equal(statSync(file).mode & 0o777, 0o600);
  const refreshed = new DatabaseSync(db, { readOnly: true });
  try {
    assert.equal(refreshed.prepare("SELECT page_host FROM embed_sites").get().page_host, "updated.test");
  } finally {
    refreshed.close();
  }
  rmSync(sql);
  symlinkSync(db, sql);
  assert.throws(() => refresh(seed), /D1_EXPORT_PATH/);
  verifyClean();
}

try {
  checkSnapshotRefresh();
  // Both bindings use disposable IDs and the same private temporary config.
  // Local export and execute use the .wrangler state beside this config.
  writeFileSync(join(cwd, "wrangler.json"), JSON.stringify({
    name: "local-recovery",
    d1_databases: ["SOURCE", "RESTORED"].map(binding => ({
      binding, database_name: "test-" + binding.toLowerCase(), database_id: randomUUID(),
    })),
  }));
  const inserts = tables.filter(table => table !== "contact_notifications")
    .map(table => `INSERT INTO ${table} ${fixtures[table]};`).join("\n");
  writeFileSync(join(cwd, "seed.sql"), schema.replace(migration.trim(), "") + "\n" + inserts, { mode: 0o600 });
  local("execute", "SOURCE", "--yes", "--file", "seed.sql");
  writeFileSync(join(cwd, "release.sql"), migration);
  local("execute", "SOURCE", "--yes", "--file", "release.sql");
  assert.deepEqual(query("SOURCE", "SELECT * FROM contact_notifications"), [[]]);
  assert.deepEqual(query("SOURCE", "SELECT label, environment, notes FROM embed_installations"),
    [[{ label: "Saved label", environment: "staging", notes: "Keep these notes" }]]);
  query("SOURCE", "INSERT INTO contact_notifications " + fixtures.contact_notifications);
  const expected = snapshot("SOURCE");
  local("execute", "SOURCE", "--yes", "--file", "release.sql");
  assert.deepEqual(snapshot("SOURCE"), expected, "Repeating the release migration changed existing data.");
  local("export", "SOURCE", "--output", "checkpoint.sql");

  // Simulate a post-backup loss. A real restore must preserve that isolated
  // source for investigation, including its changed notification queue.
  query("SOURCE", "DELETE FROM contact_submissions WHERE id = 'one'");
  const remaining = "SELECT submission_id FROM contact_notifications ORDER BY submission_id";
  assert.deepEqual(query("SOURCE", remaining), [[{ submission_id: "two" }]]);
  local("execute", "RESTORED", "--yes", "--file", "checkpoint.sql");
  assert.deepEqual(snapshot("RESTORED"), expected, "Recovered schema or records differ.");
  assert.deepEqual(query("SOURCE", remaining), [[{ submission_id: "two" }]]);
  const indexes = expected.objects.filter(row => row.type === "index").length;
  const rows = expected.records.reduce((sum, records) => sum + records.length, 0);
  console.log(`Local D1 recovery verified ${tables.length} tables, ${indexes} indexes and ${rows} synthetic rows.`);
} finally {
  rmSync(cwd, { force: true, recursive: true, maxRetries: 3 });
}
