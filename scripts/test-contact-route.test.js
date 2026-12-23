import { afterEach, beforeEach, expect, mock, spyOn, test } from "bun:test";
import { NextRequest } from "next/server";

const run = mock();
const bind = mock(() => ({ run }));
const database = { prepare: () => ({ bind }) };
const getD1Database = mock();
const send = mock();
const keys = ["RESEND_API_KEY", "ADMIN_EMAIL", "CONTACT_MAIL_SOURCE"];
const storeGet = mock();
const useKey = mock();
const originalEnv = new Map(keys.map(key => [key, process.env[key]]));

// Exercise the real mail adapter with no network calls or live credentials.
mock.module("@/lib/db/d1", () => ({ getD1Database }));
mock.module("server-only", () => ({}));
mock.module("@opennextjs/cloudflare", () => ({
  getCloudflareContext: async () => ({ env: { CONTACT_MAIL_KEY: { get: storeGet } } }),
}));
mock.module("resend", () => ({ Resend: class {
  constructor(key) { useKey(key); }
  emails = { send };
} }));
const { POST } = await import("../src/app/api/contact/route");

const message = {
  name: "Test Sender",
  email: "sender@example.com",
  subject: "Project inquiry",
  message: "Can we work on a project together?",
};
const messageId = "d2515072-11a1-4c0c-be35-619dc714b973";
const emailFailure = {
  data: null,
  error: { name: "restricted_api_key", statusCode: 403, message: message.email },
};

beforeEach(() => {
  delete process.env.CONTACT_MAIL_SOURCE;
  storeGet.mockClear();
  useKey.mockClear();
  getD1Database.mockClear().mockResolvedValue(database);
  bind.mockClear();
  run.mockClear().mockResolvedValue({ meta: { changes: 1 } });
  process.env.RESEND_API_KEY = "re_test";
  process.env.ADMIN_EMAIL = "owner@example.com";
  send.mockClear().mockResolvedValue({ data: { id: messageId }, error: null });
  spyOn(console, "info").mockImplementation(() => {});
  spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  mock.restore();
  for (const [key, value] of originalEnv) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

async function submit(body = message) {
  const request = new NextRequest("https://example.com/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const response = await POST(request);
  return { status: response.status, data: await response.json() };
}

test("records and emails a valid message with a matching submission ID", async () => {
  const { status, data } = await submit();
  expect(status).toBe(200);
  expect(data.success).toBe(true);
  expect(data.id).toBeTruthy();
  expect(bind.mock.calls[0].slice(0, 5)).toEqual([
    data.id, message.name, message.email, message.subject, message.message,
  ]);
  expect(run).toHaveBeenCalledTimes(1);
  expect(send).toHaveBeenCalledTimes(1);
  const [payload, options] = send.mock.calls[0];
  expect(payload.to).toBe("owner@example.com");
  expect(payload.replyTo).toBe(message.email);
  expect(payload.subject).toContain(message.subject);
  expect(options.signal).toBeInstanceOf(AbortSignal);
  expect(console.info.mock.calls).toEqual([[{
    type: "contact_submission", submissionId: data.id, recorded: true,
    notification: "accepted", messageId,
  }]]);
  expect(data.messageId).toBeUndefined();
});

test("release uses only the bound key, even with a legacy credential", async () => {
  process.env.CONTACT_MAIL_SOURCE = "secrets-store";
  storeGet.mockResolvedValue("synthetic-release-key");
  expect((await submit()).status).toBe(200);
  expect(useKey.mock.calls).toEqual([["synthetic-release-key"]]);
  expect(send).toHaveBeenCalledTimes(1);
});

test("a failed release key read preserves D1 without sending through the legacy key", async () => {
  process.env.CONTACT_MAIL_SOURCE = "secrets-store";
  storeGet.mockRejectedValue(new Error("private diagnostic"));
  expect((await submit()).status).toBe(200);
  expect(run).toHaveBeenCalledTimes(1);
  expect(send).not.toHaveBeenCalled();
  expect(console.error).toHaveBeenCalledWith(expect.objectContaining({ code: "credential_unavailable" }));
  expect(JSON.stringify(console.error.mock.calls)).not.toContain("private diagnostic");
});

test("rejects invalid input before attempting storage or email", async () => {
  const { status, data } = await submit({ ...message, email: "invalid" });
  expect(status).toBe(400);
  expect(data.success).toBe(false);
  expect(data.details.email.length).toBeGreaterThan(0);
  expect(getD1Database).not.toHaveBeenCalled();
  expect(send).not.toHaveBeenCalled();
});

test("accepts a saved message when email fails", async () => {
  send.mockResolvedValue(emailFailure);
  const { status, data } = await submit();
  expect(run).toHaveBeenCalledTimes(1);
  expect(send).toHaveBeenCalledTimes(1);
  expect(status).toBe(200);
  expect(data.success).toBe(true);
  expect(console.error.mock.calls).toEqual([[{
    type: "contact_submission", submissionId: data.id, recorded: true,
    notification: "failed", code: "restricted_api_key", status: 403,
  }]]);
  expect(data.code).toBeUndefined();
});

test("accepts an emailed message when storage throws", async () => {
  run.mockRejectedValue(new Error(message.email));
  const { status, data } = await submit();
  expect(run).toHaveBeenCalledTimes(1);
  expect(send).toHaveBeenCalledTimes(1);
  expect(status).toBe(200);
  expect(data.success).toBe(true);
  expect(console.error.mock.calls).toEqual([[{
    type: "contact_submission", submissionId: data.id, recorded: false,
    notification: "accepted", messageId,
  }]]);
});

for (const [scenario, failStorage] of [
  ["D1 is unavailable", () => getD1Database.mockResolvedValue(null)],
  ["the insert throws", () => run.mockRejectedValue(new Error("Simulated storage failure"))],
  ["the insert writes no rows", () => run.mockResolvedValue({ meta: { changes: 0 } })],
]) {
  test(`returns 503 when email fails and ${scenario}`, async () => {
    failStorage();
    send.mockResolvedValue(emailFailure);
    const { status, data } = await submit();
    expect(getD1Database).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledTimes(1);
    expect(status).toBe(503);
    expect(data.success).toBe(false);
    expect(data.error).toMatch(/try again/i);
    expect(data.id).toBeUndefined();
  });
}

test("escapes form content in HTML but preserves the plain text alternative", async () => {
  const input = {
    ...message,
    name: "O'Brien & Co",
    subject: 'A "quote" <here>',
    message: "<a href='https://example.com'>test</a>",
    source: "<img src=untrusted>",
  };
  await submit(input);
  const [{ html, text }] = send.mock.calls[0];
  expect(html).toContain("O&#39;Brien &amp; Co");
  expect(html).toContain("A &quot;quote&quot; &lt;here&gt;");
  expect(html).toContain("&lt;a href=&#39;");
  expect(html).not.toContain(input.source);
  expect(text).toContain(input.message);
});

test("rejects multiline subjects", async () => {
  expect((await submit({ ...message, subject: "hello\r\nfrom: test" })).status).toBe(400);
  expect(send).not.toHaveBeenCalled();
  expect(run).not.toHaveBeenCalled();
});

for (const [key, code] of [
  ["RESEND_API_KEY", "missing_api_key"],
  ["ADMIN_EMAIL", "invalid_admin_email"],
]) {
  test(`keeps the D1 copy with a blank ${key}`, async () => {
    process.env[key] = " ";
    expect((await submit()).status).toBe(200);
    expect(send).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledWith(expect.objectContaining({ code, recorded: true }));
  });
}

for (const [scenario, response, code] of [
  ["unrecognized provider error", { error: { name: message.name, statusCode: message.email } }, "provider_error"],
  ["invalid provider ID", { data: { id: message.email }, error: null }, "invalid_provider_response"],
  ["provider exception", new Error(message.email), "send_exception"],
]) {
  test(`protects private details on ${scenario}`, async () => {
    if (response instanceof Error) send.mockRejectedValue(response);
    else send.mockResolvedValue(response);
    const { data } = await submit();
    expect(data.success).toBe(true);
    expect(console.error).toHaveBeenCalledWith(expect.objectContaining({ code, recorded: true }));
    const output = JSON.stringify([console.error.mock.calls, console.info.mock.calls, data]);
    expect(output).not.toContain(message.email);
    expect(output).not.toContain(message.name);
  });
}
