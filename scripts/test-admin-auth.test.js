import { afterEach, beforeEach, expect, mock, test } from "bun:test";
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
  getD1Database.mockClear();
});

afterEach(() => {
  for (const [key, value] of saved) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

const request = (path, method = "GET") => new NextRequest("https://example.test" + path, { method });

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

test("admin pages match the middleware", () => {
  for (const url of ["/admin", "/admin/dashboard", "/admin/submissions/123", "/admin/embed-analytics"]) {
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
  for (const url of ["/", "/sign-in", "/projects", "/api/healthz", "/api/github-repos", "/api/contact"]) {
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
