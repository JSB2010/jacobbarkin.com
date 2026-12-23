#!/usr/bin/env bun

import assert from "node:assert/strict";

const url = process.argv[2] || process.env.HEALTH_ENDPOINT_URL || "http://localhost:3000/api/healthz";

async function probe(method, status) {
  const response = await fetch(url, {
    method,
    redirect: "manual",
    signal: AbortSignal.timeout(15_000),
  });
  assert.equal(response.status, status, method + " returned HTTP " + response.status);
  return response;
}

const response = await probe("GET", 200);
const health = await response.json();
assert.equal(health.status, "healthy");
assert.equal(health.checks?.database?.status, "ok");
assert.equal(typeof health.version, "string");
assert.ok(Number.isFinite(Date.parse(health.timestamp)));
assert.ok(Number.isFinite(health.uptime) && health.uptime >= 0);
assert.ok(Date.parse(health.timestamp) - health.uptime >= Date.UTC(2020, 0, 1),
  "Health uptime appears to be measured from the Unix epoch");
const expected = process.env.EXPECTED_WORKER_VERSION;
if (expected) assert.equal(health.version, expected, "Unexpected Worker version");

await probe("HEAD", 200);
const options = await probe("OPTIONS", 204);
assert.equal(options.headers.get("access-control-allow-origin"), "*");
const allowed = options.headers.get("access-control-allow-methods")?.split(/,\s*/);
for (const method of ["GET", "HEAD", "OPTIONS"]) assert(allowed?.includes(method));
console.log("GET, HEAD and OPTIONS passed. D1 healthy. Version", health.version);
