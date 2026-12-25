import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { requireHttps } from "../worker/https.mjs";
import { guardPreview, previewHost } from "../worker/preview.mjs";
import { checkTarget } from "./check-d1-target.mjs";

// Also checks both production and preview D1 bindings against independent pins.
checkTarget("staging");
const source = readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8");
const config = JSON.parse(source.replace(/^[ \t]*\/\/.*$/gm, ""));
const { previews } = config;
assert.equal(config.main, "worker/index.mjs");
assert.equal(config.vars.DEPLOYMENT_ENV, "production");
assert.equal(config.vars.CONTACT_MAIL_SOURCE, "secrets-store");
assert.deepEqual(previews.version_metadata, { binding: "CF_VERSION_METADATA" });
assert.deepEqual(previews.images, { binding: "IMAGES" });
assert.equal(previews.vars.DEPLOYMENT_ENV, "staging");
assert.equal(previews.vars.ADMIN_EMAIL, "delivered@resend.dev");
assert.equal(previews.vars.SITE_URL, undefined);
assert.equal(previews.vars.CONTACT_MAIL_SOURCE, undefined);
for (const [name, value] of Object.entries(previews.vars)) {
  if (["CLERK_PUBLISHABLE_KEY", "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY"].includes(name)) {
    assert(typeof value === "string" && value.startsWith("pk_test_"), "Use only Clerk development keys in previews.");
  } else {
    assert(!/KEY|SECRET|TOKEN|PASSWORD|ADMIN_ID|ADMIN_USER_ID/.test(name), "Keep credentials out of preview vars.");
  }
}
assert.deepEqual(previews.ratelimits, [{
  name: "CONTACT_RATE_LIMITER", namespace_id: "2843102", simple: { limit: 6, period: 60 },
}]);
assert(!config.ratelimits.some(rate => rate.namespace_id === "2843102"), "Rate limit counters must be isolated.");
assert.deepEqual(config.ratelimits.find(rate => rate.name === "VITALS_RATE_LIMITER"), {
  name: "VITALS_RATE_LIMITER", namespace_id: "2843103", simple: { limit: 60, period: 60 },
});
assert.equal(new Set(config.ratelimits.map(rate => rate.namespace_id)).size, config.ratelimits.length);
assert(!previews.services?.length, "A preview cannot call through to the production Worker.");
assert(!previews.secrets_store_secrets?.length, "Do not bind release credentials to previews.");
assert(!previews.triggers && !previews.routes && !previews.route, "Previews must not have schedules or routes.");

const origin = "https://branch-name-jacobbarkin.jacobbarkin.workers.dev";
const version = "https://fe2433ee-jacobbarkin.jacobbarkin.workers.dev";
const production = "https://jacobbarkin.com";
const endpoint = (host, path, method = "GET") => new Request(host + path, { method });

function blocked(request, env) {
  const response = guardPreview(request, env);
  assert.equal(response?.status, 403);
  assert.equal(response.headers.get("location"), null);
  assert.equal(response.headers.get("cache-control"), "no-store");
}

for (const host of [origin, version]) {
  for (const path of ["/", "/projects", "/writing/mock-trial", "/api/healthz", "/api/github-repos"]) {
    assert.equal(guardPreview(endpoint(host, path), config.vars), undefined);
  }
  for (const path of ["/admin", "/admin/dashboard", "/contact", "/embed", "/signatures/kent-denver/html", "/sign-in", "/sign-in/callback", "/api/admin/submissions", "/api/embed-report/events"]) {
    const request = endpoint(host, path + "?state=private");
    blocked(request, config.vars);
    blocked(request, {});
    assert.equal(guardPreview(request, previews.vars), undefined);
  }
  for (const method of ["POST", "PUT", "DELETE", "PATCH"]) {
    for (const path of ["/api/contact", "/api/embed-analytics", "/api/webhooks/resend", "/projects"]) {
      const request = endpoint(host, path, method);
      blocked(request, config.vars);
      blocked(request, { DEPLOYMENT_ENV: "unknown" });
      assert.equal(guardPreview(request, previews.vars), undefined);
      assert.equal(guardPreview(endpoint(production, path, method), config.vars), undefined);
    }
  }
}

for (const path of ["/admin.rsc", "/CONTACT/", "//sign-in", "/api%2Fadmin/submissions"]) {
  blocked(endpoint(version, path, "HEAD"), config.vars);
}
for (const binding of ["WORKER_SELF_REFERENCE", "CONTACT_MAIL_KEY", "RESEND_WEBHOOK_KEY"]) {
  blocked(endpoint(origin, "/api/contact", "POST"), { ...previews.vars, [binding]: {} });
}
blocked(endpoint(origin, "/contact"), { ...previews.vars, CONTACT_MAIL_SOURCE: "secrets-store" });
blocked(endpoint(origin.replace("https:", "http:"), "/admin"), previews.vars);
blocked(endpoint("https://jacobbarkin.jacobbarkin.workers.dev", "/api/contact", "POST"), config.vars);

const secure = requireHttps(new Request("http://jacobbarkin.com/contact?from=card"));
assert.equal(secure.status, 308);
assert.equal(secure.headers.get("location"), "https://jacobbarkin.com/contact?from=card");
for (const url of ["https://jacobbarkin.com/contact", "http://localhost:8787/contact", "http://notjacobbarkin.com/contact"]) {
  assert.equal(requireHttps(new Request(url)), undefined);
}

// Offline unless a specific protected native Preview is supplied.
if (process.argv.length > 2) {
  assert(process.argv.length === 4 && process.argv[2] === "--check-access",
    "Usage: node scripts/test-previews.mjs [--check-access <preview-url>]");
  const target = new URL(process.argv[3]);
  assert(target.protocol === "https:" && previewHost.test(target.hostname) &&
    !target.port && !target.username && !target.password && target.pathname === "/" &&
    !target.search && !target.hash, "Expected a jacobbarkin HTTPS Preview origin.");
  for (const path of ["/", "/api/healthz", "/admin/dashboard", "/contact"]) {
    const response = await fetch(target.origin + path, {
      redirect: "manual", credentials: "omit", signal: AbortSignal.timeout(10000),
    });
    assert.equal(response.status, 302, "Cloudflare Access is required on " + path);
    const redirect = new URL(response.headers.get("location"));
    assert.equal(redirect.origin, "https://askthekidz.cloudflareaccess.com", "Unexpected Access destination");
    assert.equal(redirect.pathname, "/cdn-cgi/access/login/" + target.hostname);
  }
  console.log("Verified anonymous Access redirects.");
}
console.log("Native Preview bindings and production URL isolation verified.");
