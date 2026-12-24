import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { Database } from "bun:sqlite";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";

const key = Buffer.from("local signing fixture only");
const secret = "whsec_" + key.toString("base64");
const submission = crypto.randomUUID();
const message = crypto.randomUUID();
const instant = "2026-12-01T10:00:00.000Z";
const keys = ["CONTACT_MAIL_SOURCE", "RESEND_WEBHOOK_SECRET"];
const original = new Map(keys.map(k => [k, process.env[k]]));
const getD1Database = mock();
const getSecret = mock();
const requireAdmin = mock();
mock.module("@/lib/db/d1", () => ({ getD1Database }));
mock.module("@/lib/admin/auth", () => ({ requireAdmin }));
mock.module("@opennextjs/cloudflare", () => ({
  getCloudflareContext: async () => ({ env: { RESEND_WEBHOOK_KEY: { get: getSecret } } }),
}));

// Use the real Resend verifier and real SQL, without a network or a live database.
const { POST } = await import("../src/app/api/webhooks/resend/route");
const { GET } = await import("../src/app/api/admin/submissions/route");
let db;
beforeEach(() => {
  delete process.env.CONTACT_MAIL_SOURCE;
  process.env.RESEND_WEBHOOK_SECRET = secret;
  getSecret.mockReset();
  requireAdmin.mockReset().mockResolvedValue("admin");
  db = new Database(":memory:");
  db.exec(readFileSync("src/lib/db/schema.sql", "utf8"));
  db.query(`INSERT INTO contact_submissions(id, name, email, message, created_at)
            VALUES (?, 'Example', 'sample@example.com', 'Hello', ?)`).run(submission, instant);
  db.query(`INSERT INTO contact_notifications(submission_id, status, message_id, attempts, created_at, updated_at)
            VALUES (?, 'accepted', ?, 1, ?, ?)`).run(submission, message, instant, instant);
  getD1Database.mockReset().mockResolvedValue({
    prepare: sql => ({
      bind: (...params) => ({
        run: () => ({ meta: db.query(sql).run(...params) }),
        first: () => db.query(sql).get(...params),
        all: () => ({ results: db.query(sql).all(...params) }),
      }),
    }),
  });
});

afterEach(() => {
  db.close();
  for (const [k, value] of original) {
    if (value === undefined) delete process.env[k];
    else process.env[k] = value;
  }
});

const row = () => db.query("SELECT * FROM contact_notifications").get();
const admin = query => GET(new Request("https://example.com/api/admin/submissions?" + query));
function event(type = "email.delivered", { email = message, tag, time = instant, stale = false, change = "" } = {}) {
  const id = "msg_local";
  const timestamp = Math.floor(Date.now() / 1000) - (stale ? 600 : 0);
  const payload = JSON.stringify({
    type,
    created_at: time,
    data: { email_id: email, tags: tag && { submission_id: tag } },
  }, null, 2);
  const signature = createHmac("sha256", key).update([id, timestamp, payload].join(".")).digest("base64");
  return POST(new Request("https://example.com/api/webhooks/resend", {
    method: "POST",
    body: payload + change,
    headers: {
      "svix-id": id,
      "svix-timestamp": String(timestamp),
      "svix-signature": "v1," + signature,
    },
  }));
}

test("missing, changed and stale signatures never reach D1", async () => {
  expect((await POST(new Request("https://example.com", { method: "POST" }))).status).toBe(401);
  expect((await event(undefined, { change: " " })).status).toBe(401);
  expect((await event(undefined, { stale: true })).status).toBe(401);
  expect((await event(undefined, { change: "x".repeat(65537) })).status).toBe(413);
  delete process.env.RESEND_WEBHOOK_SECRET;
  expect((await event()).status).toBe(503);
  expect(getD1Database).not.toHaveBeenCalled();
});

test("Secrets Store is required in production, even if a local secret is present", async () => {
  process.env.CONTACT_MAIL_SOURCE = "secrets-store";
  getSecret.mockRejectedValueOnce(new Error("Unavailable")).mockResolvedValueOnce(null).mockResolvedValueOnce(secret);
  expect((await event()).status).toBe(503);
  expect((await event()).status).toBe(503);
  expect(getD1Database).not.toHaveBeenCalled();
  expect((await event()).status).toBe(204);
  expect(row().status).toBe("delivered");
});

test("only supported, correlated events update a notification", async () => {
  const before = row();
  expect((await event("email.opened")).status).toBe(204);
  expect((await event(undefined, { email: crypto.randomUUID(), tag: submission })).status).toBe(204);
  expect((await event(undefined, { tag: crypto.randomUUID() })).status).toBe(204);
  expect((await event(undefined, { time: "invalid" })).status).toBe(400);
  expect(row()).toEqual(before);
  getD1Database.mockResolvedValueOnce(null);
  const unavailable = await event();
  expect(unavailable.status).toBe(503);
  expect(await unavailable.text()).toBe("");
});

test("accepted and delayed are distinct from delivered, and replays cannot undo delivery", async () => {
  await event("email.sent");
  expect(row().status).toBe("accepted");
  await event("email.delivery_delayed");
  expect(row().status).toBe("delayed");
  await event();
  const delivered = row();
  expect(delivered.status).toBe("delivered");
  await event();
  await event("email.sent");
  await event("email.delivery_delayed", { time: "2026-12-02T00:00:00.000Z" });
  await event("email.bounced", { time: "2026-11-30T00:00:00.000Z" });
  expect(row()).toEqual(delivered);
  await event("email.complained");
  expect(row().status).toBe("complained");
});

test("the newest delay wins over stale events, while exact replays remain a no-op", async () => {
  const latest = "2026-12-01T10:30:00.000Z";
  await event("email.delivery_delayed");
  await event("email.delivery_delayed", { time: latest });
  expect(row().last_event_at).toBe(latest);
  // Use a sentinel so even a same-millisecond rewrite can be detected.
  db.exec("UPDATE contact_notifications SET updated_at = '2026-12-01T10:31:00.000Z'");
  const delayed = row();
  await event("email.delivery_delayed", { time: latest });
  await event("email.delivered", { time: "2026-12-01T10:15:00.000Z" });
  expect(row()).toEqual(delayed);
  await event("email.delivered", { time: "2026-12-01T10:45:00.000Z" });
  expect(row().status).toBe("delivered");
});

for (const status of ["failed", "bounced", "suppressed", "complained"]) {
  test(`${status} is terminal and does not enqueue a new message`, async () => {
    await event("email." + status);
    await event();
    expect(row()).toMatchObject({ status, next_attempt_at: null });
  });
}

test("signed submission tag links an in-flight send and cancels pending retries", async () => {
  db.exec(`UPDATE contact_notifications SET status = 'retrying', message_id = NULL,
           next_attempt_at = '2026-12-01T12:00:00Z', last_error = 'timeout'`);
  await event("email.sent", { tag: crypto.randomUUID() });
  expect(row().status).toBe("retrying");
  await event("email.sent", { tag: submission });
  expect(row()).toMatchObject({ status: "accepted", message_id: message, next_attempt_at: null, last_error: null });
  await event();
  expect(row().status).toBe("delivered");
});

test("accepted mail without delivery confirmation needs review after a day, without a new send", async () => {
  db.exec("UPDATE contact_notifications SET updated_at = datetime('now', '-25 hours')");
  expect((await (await admin("attention=1")).json()).total).toBe(1);
  expect(row()).toMatchObject({ status: "accepted", next_attempt_at: null });
  await event("email.delivered");
  expect((await (await admin("attention=1")).json()).total).toBe(0);
});

test("admin only, filter and count across pages, no provider identifiers or message content in statistics", async () => {
  db.exec("UPDATE contact_notifications SET updated_at = datetime('now')");
  requireAdmin.mockResolvedValueOnce(null);
  expect((await admin("")).status).toBe(401);
  expect(getD1Database).not.toHaveBeenCalled();
  db.exec(`INSERT INTO contact_submissions(id, name, email, message, created_at)
           VALUES ('legacy', 'Other', 'other@example.com', 'Older', '2025-01-01T00:00:00.000Z')`);
  const result = await admin("orderBy=status");
  expect(result.headers.get("cache-control")).toContain("no-store");
  expect((await result.json()).total).toBe(2);
  expect((await (await admin("attention=1")).json()).total).toBe(0);
  await event("email.failed");
  const filtered = await (await admin("attention=1&search=Example&status=new&priority=1&orderBy=updated_at")).json();
  expect(filtered.total).toBe(1);
  expect(filtered.submissions[0]).toMatchObject({ notification_status: "failed", status: "new", notification_attempts: 1 });
  expect(JSON.stringify(filtered)).not.toContain(message);
  const single = await (await admin("id=" + submission)).json();
  expect(single.submissions).toEqual(filtered.submissions);
  const stats = await (await admin(`stats=1&today=${instant}&week=${instant}&month=${instant}`)).json();
  expect(stats).toEqual({ total: 2, today: 1, week: 1, month: 1, attention: 1, accepted: 0, delivered: 0 });
});

test("pre-migration inbox remains accessible and never reports delivery", async () => {
  db.exec("DROP TABLE contact_notifications");
  const inbox = await (await admin("")).json();
  expect(inbox.total).toBe(1);
  expect(inbox.submissions[0].notification_status).toBeNull();
  const stats = await (await admin(`stats=1&today=${instant}&week=${instant}&month=${instant}`)).json();
  expect(stats).toMatchObject({ total: 1, delivered: 0, accepted: 0 });
  expect((await event()).status).toBe(503);
  db.exec("DROP TABLE contact_submissions");
  expect((await admin("")).status).toBe(500);
});

test("dashboard flags an expired send lease, leaving active sends alone", async () => {
  db.exec(`UPDATE contact_notifications SET status = 'sending', message_id = NULL,
           next_attempt_at = datetime('now', '+1 hour')`);
  expect((await (await admin("attention=1")).json()).total).toBe(0);
  db.exec("UPDATE contact_notifications SET next_attempt_at = datetime('now', '-1 hour')");
  expect((await (await admin("attention=1")).json()).total).toBe(1);
  await event("email.delivered", { tag: submission });
  expect(row().status).toBe("delivered");
  expect((await (await admin("attention=1")).json()).total).toBe(0);
});
