import { afterEach, beforeEach, expect, mock, spyOn, test } from "bun:test";

const limit = mock();
const getCloudflareContext = mock();
mock.module("server-only", () => ({}));
mock.module("@opennextjs/cloudflare", () => ({ getCloudflareContext }));
const { parseContactRequest } = await import("../src/lib/contact/guard");
const { POST: reportVital } = await import("../src/app/api/vitals/route");

const origin = "https://example.com";
const message = {
  name: "Álex López",
  email: "sender@example.com",
  subject: "Project inquiry",
  message: "Hello!\r\n\tCould we collaborate? 😊",
};
const ip = "192.0.2.3";
const nodeEnv = process.env.NODE_ENV;

beforeEach(() => {
  const counts = new Map();
  limit.mockReset().mockImplementation(async ({ key, delta }) => {
    const used = counts.get(key) ?? 0;
    counts.set(key, used + delta);
    return { success: used < 6 };
  });
  getCloudflareContext.mockReset().mockResolvedValue({ env: { CONTACT_RATE_LIMITER: { limit } } });
  spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  mock.restore();
  if (nodeEnv === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = nodeEnv;
});

function request(body, headers = {}) {
  return new Request(origin + "/api/contact", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8", ...headers },
    body,
  });
}

function submit(fields = {}, headers = {}) {
  return parseContactRequest(request(JSON.stringify({ ...message, ...fields }), headers));
}

test("accepts same-origin multilingual text and whitelists normalized fields", async () => {
  const fields = { ...message, userAgent: "browser", source: "contact" };
  const result = await submit(
    { ...fields, name: "  " + message.name, website: "", unexpected: "ignored" },
    { origin, "sec-fetch-site": "same-origin", "cf-connecting-ip": ip }
  );
  expect(result.data).toEqual(fields);
  expect(limit).toHaveBeenCalledTimes(2);
  expect(limit.mock.calls[0][0]).toEqual({ key: expect.stringMatching(/^sender:[a-f0-9]{64}$/), delta: 2 });
  expect(limit.mock.calls[1][0]).toEqual({ key: expect.stringMatching(/^network:[a-f0-9]{64}$/), delta: 1 });
});

test("accepts the browser's same-origin form after Next normalizes a local URL", async () => {
  const parsed = await parseContactRequest(new Request("http://localhost:3000/api/contact", {
    method: "POST",
    headers: {
      "content-type": "application/json", origin: "http://127.0.0.1:3000", "sec-fetch-site": "same-origin",
    },
    body: JSON.stringify(message),
  }));
  expect(parsed.data).toMatchObject(message);
});

test("rejects foreign browser requests and non-JSON bodies before counting", async () => {
  expect((await submit({}, { origin: "https://other.example.com" })).response.status).toBe(403);
  expect((await submit({}, { "sec-fetch-site": "cross-site" })).response.status).toBe(403);
  expect((await submit({}, { "sec-fetch-site": "same-site" })).response.status).toBe(403);
  expect((await submit({}, { "content-type": "text/plain" })).response.status).toBe(415);
  for (const body of [undefined, "{", "null", new Uint8Array([0xff])]) {
    expect((await parseContactRequest(request(body))).response.status).toBe(400);
  }
  expect(getCloudflareContext).not.toHaveBeenCalled();
});

test("rejects overlong fields, invalid text, and a filled anti-spam field without counting", async () => {
  for (const [field, value] of [
    ["name", "a".repeat(121)], ["name", "a\tb"], ["subject", "a".repeat(181)],
    ["subject", "hello\r\nInjected"], ["message", "  "], ["message", "x".repeat(8001)],
    ["message", "hidden\0character"], ["email", "invalid"], ["website", "https://spam.example.com"],
    ["userAgent", "a".repeat(1025)], ["source", "a".repeat(101)],
  ]) {
    const { response } = await submit({ [field]: value });
    expect(response.status).toBe(400);
    expect((await response.json()).details[field].length).toBeGreaterThan(0);
  }
  expect(getCloudflareContext).not.toHaveBeenCalled();
});

test("bounds declared and actual request bytes independently", async () => {
  const declared = request("{}");
  declared.headers.set("content-length", "32769");
  expect((await parseContactRequest(declared)).response.status).toBe(413);
  expect(declared.bodyUsed).toBe(false);
  const streamed = request(new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(32768));
      controller.enqueue(new Uint8Array(1));
      controller.close();
    },
  }));
  streamed.headers.delete("content-length");
  expect((await parseContactRequest(streamed)).response.status).toBe(413);
  expect(getCloudflareContext).not.toHaveBeenCalled();
});

test("combines case variants of a sender and ignores untrusted forwarding headers", async () => {
  const headers = { "x-forwarded-for": ip, "x-real-ip": ip };
  for (let i = 0; i < 3; i++) expect((await submit({}, headers)).data).toBeDefined();
  const { response } = await submit({ email: message.email.toUpperCase() }, headers);
  expect(response.status).toBe(429);
  expect(response.headers.get("retry-after")).toBe("60");
  expect(limit).toHaveBeenCalledTimes(4);
});

test("limits the trusted network independently when senders change", async () => {
  for (let i = 0; i < 6; i++) {
    expect((await submit({ email: i + "@example.com" }, { "cf-connecting-ip": ip })).data).toBeDefined();
  }
  expect((await submit({}, { "cf-connecting-ip": ip })).response.status).toBe(429);
  expect((await submit({}, { "cf-connecting-ip": "192.0.2.4" })).data).toBeDefined();
});

test("fails safely on an unavailable binding without exposing private details", async () => {
  process.env.NODE_ENV = "production";
  getCloudflareContext.mockResolvedValueOnce({ env: {} });
  expect((await submit()).response.status).toBe(503);
  limit.mockRejectedValueOnce(new Error(message.email));
  const { response } = await submit();
  expect(response.status).toBe(503);
  expect(response.headers.get("retry-after")).toBe("60");
  expect(JSON.stringify([console.error.mock.calls, await response.json()])).not.toContain(message.email);
});

test("production and staging use separate counters with the expected minute budget", async () => {
  const ids = [];
  const production = Bun.JSONC.parse(await Bun.file("wrangler.jsonc").text());
  for (const config of [production, production.previews]) {
    const binding = config.ratelimits.find(item => item.name === "CONTACT_RATE_LIMITER");
    expect(binding.simple).toEqual({ limit: 6, period: 60 });
    expect(binding.namespace_id).toMatch(/^\d+$/);
    ids.push(binding.namespace_id);
  }
  expect(ids[0]).not.toBe(ids[1]);
});

test("vitals skip excess or unavailable samples without using the contact budget", async () => {
  const info = spyOn(console, "info").mockImplementation(() => {});
  const vitals = mock().mockResolvedValueOnce({ success: true })
    .mockResolvedValueOnce({ success: false }).mockRejectedValueOnce(new Error("unavailable"));
  getCloudflareContext.mockResolvedValue({
    env: { VITALS_RATE_LIMITER: { limit: vitals }, CONTACT_RATE_LIMITER: { limit } },
  });
  const sample = { page: "home", viewport: "small", metric: "LCP", value: 1200 };
  const report = () => reportVital(new Request(origin + "/api/vitals", {
    method: "POST", body: JSON.stringify(sample),
    headers: { origin, "content-type": "application/json", "cf-connecting-ip": ip,
      "content-length": String(JSON.stringify(sample).length) },
  }));
  for (let i = 0; i < 3; i++) expect((await report()).status).toBe(204);
  getCloudflareContext.mockResolvedValueOnce({ env: {} });
  expect((await report()).status).toBe(204);
  expect(vitals).toHaveBeenCalledTimes(3);
  expect(vitals.mock.calls[0][0].key).toMatch(/^vitals:[a-f0-9]{64}$/);
  expect(info.mock.calls).toEqual([[{ type: "web_vital", ...sample }]]);
  expect(limit).not.toHaveBeenCalled();
});
