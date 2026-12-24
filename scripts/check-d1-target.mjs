#!/usr/bin/env node

// Offline comparison only. Pin the expected resources independently of the file
// used by Wrangler so an accidental binding swap fails before a recovery.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const configFile = "wrangler.jsonc";
const targets = {
  production: {
    name: "jacobbarkin-db", uuid: "3b13bb0f-b103-47d9-aa5d-bfa6d8e3334c",
  },
  staging: {
    name: "jacobbarkin-staging-db", uuid: "4b44ebd9-79cb-4aa5-ae24-0e6ec2ce34f0",
  },
};

export function checkTarget(environment, info) {
  assert(Object.hasOwn(targets, environment), "Specify production or staging explicitly.");
  const expected = targets[environment];
  const source = readFileSync(new URL("../" + configFile, import.meta.url), "utf8");
  // The checked-in config uses only whole-line comments.
  let config;
  try {
    config = JSON.parse(source.replace(/^[ \t]*\/\/.*$/gm, ""));
  } catch {
    throw new Error(`Could not parse ${configFile}.`);
  }
  assert(config.account_id === "ad988b508d5b4a7a159944223e8b8ffb", "Unexpected Cloudflare account.");
  assert(config.name === "jacobbarkin", "Worker name mismatch.");
  // Both deployments use DB. Check both pins so a missing or shared binding fails closed.
  for (const [label, target] of Object.entries(targets)) {
    const section = label === "staging" ? config.previews : config;
    assert.deepEqual(section?.d1_databases, [{
      binding: "DB", database_name: target.name, database_id: target.uuid,
    }], `${label} D1 binding mismatch.`);
  }
  if (info !== undefined) {
    assert(info?.uuid === expected.uuid && info.name === expected.name,
      "D1 metadata does not match the selected environment.");
  }
  return { ...expected, config: configFile, worker: config.name };
}

if (process.argv[1] === import.meta.filename) {
  const [, , environment, mode] = process.argv;
  assert(process.argv.length === 3 || (process.argv.length === 4 && ["--info-stdin", "--uuid"].includes(mode)),
    "Usage: node scripts/check-d1-target.mjs production|staging [--info-stdin|--uuid]");
  let info;
  if (mode === "--info-stdin") {
    try {
      info = JSON.parse(readFileSync(0, "utf8"));
    } catch {
      throw new Error("Expected JSON from wrangler d1 info on stdin.");
    }
  }
  const target = checkTarget(environment, info);
  if (mode === "--uuid") console.log(target.uuid);
  else console.log(`Verified ${mode ? "config and metadata" : "config only"} for ${target.worker}, ${target.name} (${target.uuid}).`);
}
