import type { D1Database, D1PreparedStatement } from "../db/d1";
import { sendAdminNotification, type MailBindings, type Notification } from "../resend";

// Resend deduplicates a key for 24 hours. Never retry outside that window,
// including when a Worker was offline for an extended period.
const minute = 60_000;
const retryMinutes = [15, 60, 240, 720];
const leaseMs = 2 * minute;
const retryWindowMs = 23 * 60 * minute;
const iso = (ms: number) => new Date(ms).toISOString();

function missingQueue(error: unknown) {
  return error instanceof Error && /no such table: (?:main\.)?contact_notifications\b/i.test(error.message);
}

// Persist the submission and reserve the first attempt in the same transaction.
// Older databases can still accept submissions during a rolling upgrade.
export async function recordSubmission(
  db: D1Database, insert: D1PreparedStatement, data: Notification
): Promise<{ recorded: boolean; tracked: boolean }> {
  if (db.batch) {
    try {
      const reserve = db.prepare(`
        INSERT INTO contact_notifications
          (submission_id, status, attempts, next_attempt_at, created_at, updated_at)
        VALUES (?, 'sending', 1, ?, ?, ?)
      `).bind(data.submissionId, iso(Date.parse(data.timestamp) + leaseMs), data.timestamp, data.timestamp);
      await db.batch([insert, reserve]);
      return { recorded: true, tracked: true };
    } catch (error) {
      if (!missingQueue(error)) throw error;
      console.warn({ type: "contact_migration_pending" });
    }
  }
  return { recorded: (await insert.run()).meta.changes > 0, tracked: false };
}

export async function notify(
  data: Notification, env: MailBindings, db: D1Database | null, attempt = 1
) {
  const mail = await sendAdminNotification(data, env);
  if (!db) return mail;

  const delay = retryMinutes[attempt - 1];
  const now = Date.now();
  const next = now + delay * minute;
  const retry = !mail.success && delay !== undefined &&
    mail.code !== "invalid_idempotent_request" && mail.code !== "validation_error" &&
    next < Date.parse(data.timestamp) + retryWindowMs;

  try {
    // A verified webhook may have won the race with this send. Never undo it.
    await db.prepare(`
      UPDATE contact_notifications
      SET status = ?, message_id = ?, next_attempt_at = ?, last_error = ?, updated_at = ?
      WHERE submission_id = ? AND status = 'sending' AND attempts = ?
    `).bind(
      mail.success ? "accepted" : retry ? "retrying" : "failed",
      mail.success ? mail.messageId : null, retry ? iso(next) : null,
      mail.success ? null : mail.code, iso(now), data.submissionId, attempt
    ).run();
  } catch {
    // The lease will expire and retry the same provider key.
    console.error({ type: "contact_status_write_failed", submissionId: data.submissionId, attempt });
  }
  return mail;
}

type Due = Notification & { attempts: number };

export async function retryContactNotifications(db: D1Database, env: MailBindings) {
  let due: Due[];
  try {
    const rows = await db.prepare(`
      SELECT n.submission_id AS submissionId, n.attempts, n.created_at AS timestamp,
             s.name, s.email, s.subject, s.message
      FROM contact_notifications n JOIN contact_submissions s ON s.id = n.submission_id
      WHERE n.next_attempt_at <= ? AND n.status IN ('pending','retrying','sending')
      ORDER BY n.next_attempt_at LIMIT 10
    `).bind(iso(Date.now())).all<Due>();
    due = rows.results;
  } catch (error) {
    if (!missingQueue(error)) throw error;
    return;
  }

  for (const data of due) {
    const now = Date.now();
    const expired = data.attempts > retryMinutes.length ||
      !(Date.parse(data.timestamp) + retryWindowMs > now);
    // Compare and swap so overlapping cron runs cannot both claim a row.
    const claimed = await db.prepare(`
      UPDATE contact_notifications
      SET status = ?, attempts = ?, next_attempt_at = ?, last_error = ?, updated_at = ?
      WHERE submission_id = ? AND attempts = ? AND next_attempt_at <= ?
        AND status IN ('pending','retrying','sending')
    `).bind(
      expired ? "failed" : "sending", expired ? data.attempts : data.attempts + 1,
      expired ? null : iso(now + leaseMs), expired ? "retry_expired" : null, iso(now),
      data.submissionId, data.attempts, iso(now)
    ).run();
    if (!claimed.meta.changes || expired) continue;

    const mail = await notify(data, env, db, data.attempts + 1);
    const event = { type: "contact_retry", submissionId: data.submissionId, attempt: data.attempts + 1 };
    if (mail.success) console.info({ ...event, notification: "accepted", messageId: mail.messageId });
    else console.error({ ...event, notification: "failed", code: mail.code, status: mail.status });
  }
}
