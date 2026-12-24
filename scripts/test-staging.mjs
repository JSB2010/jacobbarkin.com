import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { requireHttps } from "../worker/https.mjs";
import { guardPreview } from "../worker/preview.mjs";
import www from "../worker/www.mjs";

const config = JSON.parse(readFileSync(new URL("../wrangler.staging.json", import.meta.url), "utf8"));
const origin = "https://jacobbarkin-staging.jacobbarkin.workers.dev";
assert.equal(config.name, "jacobbarkin-staging");
assert.equal(config.account_id, "ad988b508d5b4a7a159944223e8b8ffb");
assert.equal(config.main, "worker/index.mjs");
assert.equal(config.vars.SITE_URL, origin);
assert.equal(config.vars.DEPLOYMENT_ENV, "staging");
assert.equal(config.preview_urls, false);
assert.equal(config.workers_dev, true);
assert.deepEqual(config.ratelimits, [{
  name: "CONTACT_RATE_LIMITER", namespace_id: "2843102", simple: { limit: 6, period: 60 },
}]);
assert(!config.routes && !config.route && !config.env);
assert.deepEqual(config.services, [{ binding: "WORKER_SELF_REFERENCE", service: config.name }]);
assert.deepEqual(config.d1_databases, [{
  binding: "DB", database_name: "jacobbarkin-staging-db",
  database_id: "4b44ebd9-79cb-4aa5-ae24-0e6ec2ce34f0",
}]);
assert(!Object.keys(config.vars).some(name => /KEY|SECRET|TOKEN|PASSWORD/.test(name)));
assert(!config.secrets_store_secrets, "Staging must not bind release credentials");

// Only the explicit deployment command probes the hosted Access policy.
if (process.argv.includes("--check-access")) {
  for (const path of ["/", "/api/healthz", "/admin/dashboard", "/contact"]) {
    const response = await fetch(origin + path, {
      redirect: "manual", signal: AbortSignal.timeout(10000),
    });
    assert.equal(response.status, 302, "Staging must require Cloudflare Access on " + path);
    const redirect = new URL(response.headers.get("location"));
    assert.equal(redirect.origin, "https://askthekidz.cloudflareaccess.com", "Unexpected Access destination");
    assert.equal(redirect.pathname, "/cdn-cgi/access/login/" + new URL(origin).hostname);
  }
}

const preview = "https://test-branch-jacobbarkin.jacobbarkin.workers.dev";
for (const path of ["/admin/dashboard", "/contact", "/sign-in"]) {
  const res = guardPreview(new Request(preview + path + "?state=private"), {});
  assert.equal(res.status, 302);
  assert.equal(res.headers.get("location"), origin + path);
}
for (const method of ["POST", "PUT", "DELETE", "PATCH"]) {
  const request = host => new Request(host + "/api/contact", { method });
  assert.equal(guardPreview(request(preview), {}).status, 403);
  assert.equal(guardPreview(request(origin), config.vars), undefined);
  assert.equal(guardPreview(request("https://jacobbarkin.com"), {}), undefined);
}
assert.equal(guardPreview(new Request(preview + "/projects"), {}), undefined);

const secure = requireHttps(new Request("http://jacobbarkin.com/contact?from=card"));
assert.equal(secure.status, 308);
assert.equal(secure.headers.get("location"), "https://jacobbarkin.com/contact?from=card");
for (const url of ["https://jacobbarkin.com/contact", "http://localhost:8787/contact", "http://notjacobbarkin.com/contact"]) {
  assert.equal(requireHttps(new Request(url)), undefined);
}
const moved = www.fetch(new Request("http://www.jacobbarkin.com/writing?from=card"));
assert.equal(moved.headers.get("location"), "https://jacobbarkin.com/writing?from=card");
console.log("Staging targets, preview navigation and write isolation verified.");
