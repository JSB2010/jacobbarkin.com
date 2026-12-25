import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { Database } from "bun:sqlite";
import { AsyncLocalStorage } from "node:async_hooks";

// The Next.js matcher runs with this global in a real server.
globalThis.AsyncLocalStorage ??= AsyncLocalStorage;
const { unstable_doesMiddlewareMatch } = await import("next/experimental/testing/server");
const { NextRequest, NextResponse } = await import("next/server");

const auth = mock();
const getD1Database = mock(async () => null);
mock.module("@clerk/nextjs/server", () => ({
  auth,
  clerkMiddleware: check => async () => (await check({ protect: auth })) ?? NextResponse.next(),
}));
mock.module("@/lib/db/d1", () => ({ getD1Database }));
mock.module("@/lib/env", () => ({ env: { GEMINI_API_KEY: "local-test" } }));
mock.module("server-only", () => ({}));
mock.module("@/components/auth-provider", () => ({ AuthProvider: () => null }));
mock.module("@/components/ui/toaster", () => ({ Toaster: () => null }));

const { default: middleware, config } = await import("../src/middleware");
const { default: layout } = await import("../src/app/admin/layout");
const { getAdminAuth, requireAdmin } = await import("../src/lib/admin/auth");
const saved = new Map(["DEPLOYMENT_ENV", "ADMIN_USER_ID", "STAGING_ADMIN_ID"].map(key => [key, process.env[key]]));

beforeEach(() => {
  delete process.env.DEPLOYMENT_ENV;
  process.env.ADMIN_USER_ID = "user_production";
  process.env.STAGING_ADMIN_ID = "user_staging";
  auth.mockClear().mockResolvedValue({ userId: "user_other" });
  getD1Database.mockReset().mockResolvedValue(null);
});

afterEach(() => {
  for (const [key, value] of saved) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

const request = (path, method = "GET") => new NextRequest("https://example.test" + path, { method });

const submissions = await import("../src/app/api/admin/submissions/route");
const inbox = "/api/admin/submissions";
const update = (patch, id = "example") => submissions.PATCH(new NextRequest(
  "https://example.test" + inbox + "?id=" + encodeURIComponent(id),
  { method: "PATCH", body: JSON.stringify(patch), headers: { "Content-Type": "application/json" } }
));

test("invalid submission changes never reach D1", async () => {
  auth.mockResolvedValue({ userId: "user_production" });
  for (const patch of [
    null, undefined, [], {}, { tags: ["example"] }, { status: "new", unknown: true },
    { status: null }, { status: "done" }, { priority: 0 }, { priority: 6 },
    { priority: 1.5 }, { priority: "2" }, { priority: null },
  ]) {
    expect((await update(patch)).status).toBe(400);
  }
  expect((await update({ priority: 3 }, "  ")).status).toBe(400);
  expect((await submissions.DELETE(request(inbox, "DELETE"))).status).toBe(400);
  expect(getD1Database).not.toHaveBeenCalled();
});

test("submission updates preserve untouched fields and timestamps on repeat saves", async () => {
  auth.mockResolvedValue({ userId: "user_production" });
  const db = new Database(":memory:");
  try {
    db.exec(await Bun.file("src/lib/db/schema.sql").text());
    db.exec(`INSERT INTO contact_submissions (id, name, email, message, updated_at)
             VALUES ('example', 'Example', 'sample@example.test', 'Hello', 'original')`);
    getD1Database.mockResolvedValue({
      prepare: sql => ({ bind: (...params) => ({
        run: () => ({ meta: db.query(sql).run(...params) }),
        first: () => db.query(sql).get(...params),
        all: () => ({ results: db.query(sql).all(...params) }),
      }) }),
    });
    const row = () => db.query("SELECT status, priority, updated_at FROM contact_submissions").get();
    expect((await update({ status: "new", priority: 1 })).status).toBe(200);
    expect(row().updated_at).toBe("original");
    expect((await update({ status: "read" })).status).toBe(200);
    expect(row()).toMatchObject({ status: "read", priority: 1 });
    expect(row().updated_at).not.toBe("original");
    expect((await update({ priority: 5 })).status).toBe(200);
    expect(row()).toMatchObject({ status: "read", priority: 5 });
    expect((await update({ status: "archived", priority: 2 })).status).toBe(200);
    const filtered = await submissions.GET(request(inbox + "?status=archived&priority=2"));
    expect((await filtered.json()).total).toBe(1);
    expect((await submissions.GET(request(inbox + "?status=unknown"))).status).toBe(400);
    expect((await submissions.GET(request(inbox + "?priority=10"))).status).toBe(400);
    const remove = () => submissions.DELETE(request(inbox + "?id=example", "DELETE"));
    expect((await remove()).status).toBe(200);
    expect(row()).toBeNull();
    expect((await remove()).status).toBe(404);
    expect((await update({ status: "read" })).status).toBe(404);
  } finally {
    db.close();
  }
});

test("database errors stay out of responses and logs", async () => {
  auth.mockResolvedValue({ userId: "user_production" });
  const original = console.error;
  console.error = mock();
  try {
    const analytics = await import("../src/app/api/embed-analytics/route");
    const heartbeat = await import("../src/app/api/embed-heartbeat/route");
    const custom = await import("../src/app/api/embed-custom-content/route");
    getD1Database.mockRejectedValue(new Error("private diagnostic"));
    for (const response of [
      await submissions.GET(request(inbox)), await update({ priority: 1 }),
      await submissions.DELETE(request(inbox + "?id=example", "DELETE")),
      await analytics.POST(request("/api/embed-analytics", "POST")),
      await heartbeat.POST(request("/api/embed-heartbeat", "POST")),
      await custom.GET(request("/api/embed-custom-content?url=https://example.test")),
    ]) {
      expect(response.status).toBe(500);
      expect(await response.text()).not.toContain("private diagnostic");
    }
    expect(console.error.mock.calls).toEqual([
      ...["GET", "PATCH", "DELETE"].map(method => [{ type: "admin_submissions_failed", method }]),
      [{ type: "embed_analytics_record_failed" }],
      [{ type: "embed_heartbeat_record_failed" }],
      [{ type: "embed_content_lookup_failed" }],
    ]);
  } finally {
    console.error = original;
  }
});

test("generation failures expose only the failure category and HTTP status", async () => {
  auth.mockResolvedValue({ userId: "user_production" });
  const { POST } = await import("../src/app/api/embed-rules/generate-html/route");
  const original = { fetch, error: console.error, warn: console.warn };
  console.error = mock();
  console.warn = mock();
  try {
    const privateText = "sensitive draft";
    globalThis.fetch = mock()
      .mockRejectedValueOnce(new Error(privateText))
      .mockResolvedValueOnce(new Response(privateText, { status: 429 }))
      .mockResolvedValueOnce(Response.json({ candidates: [{ content: { parts: [{ text: privateText }] } }] }))
      .mockRejectedValueOnce(new Error(privateText));
    for (let i = 0; i < 3; i++) {
      const response = await POST(new NextRequest("https://example.test/api/embed-rules/generate-html", {
        method: "POST",
        body: JSON.stringify({ explore_site: i === 0, site_url: "https://example.test",
          messages: [{ role: "user", content: privateText }] }),
      }));
      expect(response.status).toBe(502);
      expect(await response.text()).not.toContain(privateText);
    }
    expect(console.warn.mock.calls).toEqual([[{ type: "embed_site_context_unavailable" }]]);
    expect(console.error.mock.calls).toEqual([
      [{ type: "embed_generation_failed", status: 429 }],
      [{ type: "embed_generation_invalid_json" }],
      [{ type: "embed_generation_failed", status: undefined }],
    ]);
  } finally {
    globalThis.fetch = original.fetch;
    console.error = original.error;
    console.warn = original.warn;
  }
});

test("the verified session ID must match the administrator for this deployment", async () => {
  for (const [mode, owner] of [
    [undefined, "user_production"], ["production", "user_production"],
    ["staging", "user_staging"], ["preview", null], ["", null],
  ]) {
    if (mode === undefined) delete process.env.DEPLOYMENT_ENV;
    else process.env.DEPLOYMENT_ENV = mode;
    for (const userId of ["user_production", "user_staging", "user_other"]) {
      auth.mockResolvedValue({ userId });
      const granted = userId === owner;
      expect(await requireAdmin()).toBe(granted ? userId : null);
      const response = await middleware(request("/admin"));
      expect(response.status).toBe(granted ? 200 : 403);
    }
  }
});

test("missing and empty bindings grant nobody access, even if the other environment is configured", async () => {
  for (const [mode, key] of [["production", "ADMIN_USER_ID"], ["staging", "STAGING_ADMIN_ID"]]) {
    process.env.DEPLOYMENT_ENV = mode;
    const owner = process.env[key];
    for (const userId of ["user_production", "user_staging", null]) {
      auth.mockResolvedValue({ userId });
      delete process.env[key];
      expect(await requireAdmin()).toBeNull();
      process.env[key] = "";
      expect(await requireAdmin()).toBeNull();
    }
    process.env[key] = owner;
  }
});

test("the admin layout enforces authorization independently of middleware", async () => {
  auth.mockResolvedValue({ userId: null });
  expect((await getAdminAuth()).status).toBe(401);
  await expect(layout({ children: null })).rejects.toThrow("NEXT_REDIRECT");
  auth.mockResolvedValue({ userId: "user_other" });
  expect((await getAdminAuth()).status).toBe(403);
  await expect(layout({ children: null })).rejects.toThrow("404");
  auth.mockResolvedValue({ userId: "user_production" });
  expect(await layout({ children: null })).toBeDefined();
  for (const page of ["embed", "signatures"]) {
    expect((await import(`../src/app/${page}/layout`)).default).toBe(layout);
  }
});

test("signature files are only served to the administrator", async () => {
  const { GET } = await import("../src/app/signatures/[slug]/html/route");
  const path = "/signatures/kent-denver/html", context = { params: Promise.resolve({ slug: "kent-denver" }) };
  for (const [userId, status] of [[null, 401], ["user_other", 401], ["user_production", 200]]) {
    auth.mockResolvedValue({ userId });
    expect((await GET(request(path), context)).status).toBe(status);
  }
});

test("the configured administrator can read templates through the reporting helper", async () => {
  const { GET } = await import("../src/app/api/embed-templates/route");
  for (const [mode, userId] of [["production", "user_production"], ["staging", "user_staging"]]) {
    process.env.DEPLOYMENT_ENV = mode;
    auth.mockResolvedValue({ userId });
    const response = await GET();
    expect(response.status).toBe(200);
    expect((await response.json()).templates.length).toBeGreaterThan(0);
  }
  expect(getD1Database).toHaveBeenCalledTimes(2);
});

test("private pages match the middleware", () => {
  for (const url of ["/admin", "/admin/dashboard", "/admin/submissions/123", "/admin/embed-analytics",
    "/embed", "/embed?from=test", "/embed.rsc", "/signatures", "/signatures.rsc", "/signatures/kent-denver/html"]) {
    expect(unstable_doesMiddlewareMatch({ config, url })).toBe(true);
  }
});

const publicEndpoints = new Set([
  "POST /api/embed-analytics", "POST /api/embed-heartbeat", "POST /api/embed-rules/evaluate",
  "OPTIONS /api/embed-analytics", "OPTIONS /api/embed-heartbeat", "OPTIONS /api/embed-rules/evaluate",
  "OPTIONS /api/embed-custom-content", "GET /api/embed-custom-content?url=https://example.test",
]);

test("public embed requests bypass Clerk, while ordinary pages and APIs stay outside its matcher", async () => {
  for (const entry of publicEndpoints) {
    const [method, path] = entry.split(" ");
    expect((await middleware(request(path, method))).status).toBe(200);
  }
  expect(auth).not.toHaveBeenCalled();
  for (const url of ["/", "/sign-in", "/projects", "/embed/credit.js", "/embed/credit.v3.js", "/embed/jb-logo.png", "/api/healthz", "/api/github-repos", "/api/contact"]) {
    expect(unstable_doesMiddlewareMatch({ config, url })).toBe(false);
  }
});

// Check every management handler directly so middleware cannot hide a missing
// server-side check. Only explicitly public methods are exempt.
for (const file of new Bun.Glob("**/route.ts").scanSync("src/app/api")) {
  if (!/^(admin\/|embed-)/.test(file)) continue;
  const path = "/api/" + file.replace("/route.ts", "");
  const handlers = await import("../src/app/api/" + file);
  for (const [method, handler] of Object.entries(handlers)) {
    if (!/^(GET|HEAD|POST|PUT|PATCH|DELETE|OPTIONS)$/.test(method)) continue;
    if (publicEndpoints.has(method + " " + path)) continue;
    const url = path === "/api/embed-custom-content" && method === "GET" ? path + "?list=true" : path;
    test(method + " " + url + " rejects non-admin sessions before reading D1", async () => {
      expect(unstable_doesMiddlewareMatch({ config, url })).toBe(true);
      expect((await middleware(request(url, method))).status).toBe(403);
      for (const userId of [null, "user_other"]) {
        auth.mockResolvedValue({ userId });
        expect((await handler(request(url, method))).status).toBe(401);
      }
      expect(getD1Database).not.toHaveBeenCalled();
    });
  }
}
