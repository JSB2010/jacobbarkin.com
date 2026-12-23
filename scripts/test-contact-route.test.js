import { afterEach, beforeEach, expect, mock, spyOn, test } from "bun:test";
import { NextRequest } from "next/server";

const run = mock();
const bind = mock(() => ({ run }));
const database = { prepare: () => ({ bind }) };
const getD1Database = mock();
const sendAdminNotification = mock();

// Register both replacements before importing the route. No worker, D1 or Resend client runs.
mock.module("@/lib/db/d1", () => ({ getD1Database }));
mock.module("@/lib/resend", () => ({ sendAdminNotification }));
const { POST } = await import("../src/app/api/contact/route");

const message = {
  name: "Test Sender",
  email: "sender@example.com",
  subject: "Project inquiry",
  message: "Can we work on a project together?",
};
const emailFailure = { success: false, error: "Simulated email failure" };

beforeEach(() => {
  getD1Database.mockClear().mockResolvedValue(database);
  bind.mockClear();
  run.mockClear().mockResolvedValue({ meta: { changes: 1 } });
  sendAdminNotification.mockClear().mockResolvedValue({ success: true });
  spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => mock.restore());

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
  expect(sendAdminNotification).toHaveBeenCalledTimes(1);
  expect(sendAdminNotification).toHaveBeenCalledWith(expect.objectContaining(message));
});

test("rejects invalid input before attempting storage or email", async () => {
  const { status, data } = await submit({ ...message, email: "invalid" });
  expect(status).toBe(400);
  expect(data.success).toBe(false);
  expect(data.details.email.length).toBeGreaterThan(0);
  expect(getD1Database).not.toHaveBeenCalled();
  expect(sendAdminNotification).not.toHaveBeenCalled();
});

test("accepts a saved message when email fails", async () => {
  sendAdminNotification.mockResolvedValue(emailFailure);
  const { status, data } = await submit();
  expect(run).toHaveBeenCalledTimes(1);
  expect(sendAdminNotification).toHaveBeenCalledTimes(1);
  expect(status).toBe(200);
  expect(data.success).toBe(true);
});

test("accepts an emailed message when storage throws", async () => {
  run.mockRejectedValue(new Error("Simulated storage failure"));
  const { status, data } = await submit();
  expect(run).toHaveBeenCalledTimes(1);
  expect(sendAdminNotification).toHaveBeenCalledTimes(1);
  expect(status).toBe(200);
  expect(data.success).toBe(true);
});

for (const [scenario, failStorage] of [
  ["D1 is unavailable", () => getD1Database.mockResolvedValue(null)],
  ["the insert throws", () => run.mockRejectedValue(new Error("Simulated storage failure"))],
  ["the insert writes no rows", () => run.mockResolvedValue({ meta: { changes: 0 } })],
]) {
  test(`returns 503 when email fails and ${scenario}`, async () => {
    failStorage();
    sendAdminNotification.mockResolvedValue(emailFailure);
    const { status, data } = await submit();
    expect(getD1Database).toHaveBeenCalledTimes(1);
    expect(sendAdminNotification).toHaveBeenCalledTimes(1);
    expect(status).toBe(503);
    expect(data.success).toBe(false);
    expect(data.error).toMatch(/try again/i);
    expect(data.id).toBeUndefined();
  });
}
