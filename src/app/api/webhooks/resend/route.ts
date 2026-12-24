import { getCloudflareContext } from "@opennextjs/cloudflare";
import { Resend } from "resend";
import { z } from "zod";
import { getD1Database } from "@/lib/db/d1";

// Verification is entirely local. Never load a sending credential for this route.
const verifier = new Resend(() => { throw new Error("Verification only"); }).webhooks;
const events = {
  "email.sent": "accepted",
  "email.delivery_delayed": "delayed",
  "email.delivered": "delivered",
  "email.failed": "failed",
  "email.bounced": "bounced",
  "email.suppressed": "suppressed",
  "email.complained": "complained",
} as const;

const eventSchema = z.object({
  type: z.literal(Object.keys(events) as (keyof typeof events)[]),
  created_at: z.iso.datetime({ offset: true }),
  data: z.object({
    email_id: z.uuid(),
    tags: z.object({ submission_id: z.string().optional() }).nullish(),
  }),
});

async function signingSecret() {
  if (process.env.CONTACT_MAIL_SOURCE !== "secrets-store") {
    return process.env.RESEND_WEBHOOK_SECRET?.trim();
  }
  const { env } = await getCloudflareContext({ async: true });
  const { RESEND_WEBHOOK_KEY } = env as { RESEND_WEBHOOK_KEY?: { get(): Promise<string> } };
  return (await RESEND_WEBHOOK_KEY?.get())?.trim();
}

const maxBytes = 64 * 1024;

async function readPayload(request: Request) {
  if (Number(request.headers.get("content-length")) > maxBytes) return null;
  const reader = request.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
  let size = 0;
  let body = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return body + decoder.decode();
      size += value.byteLength;
      if (size > maxBytes) {
        void reader.cancel().catch(() => {});
        return null;
      }
      body += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const headers = {
    id: request.headers.get("svix-id"),
    timestamp: request.headers.get("svix-timestamp"),
    signature: request.headers.get("svix-signature"),
  };
  if (!headers.id || !headers.timestamp || !headers.signature) return new Response(null, { status: 401 });
  const secret = await signingSecret().catch(() => undefined);
  if (!secret) return new Response(null, { status: 503 });

  let signed;
  try {
    const payload = await readPayload(request);
    if (payload === null) return new Response(null, { status: 413 });
    signed = verifier.verify({
      payload,
      headers: { id: headers.id, timestamp: headers.timestamp, signature: headers.signature },
      webhookSecret: secret,
    });
  } catch {
    return new Response(null, { status: 401 });
  }
  if (!signed || !Object.hasOwn(events, signed.type)) return new Response(null, { status: 204 });
  const parsed = eventSchema.safeParse(signed);
  if (!parsed.success) return new Response(null, { status: 400 });

  const { type, data, created_at } = parsed.data;
  const status = events[type];
  const eventTime = new Date(created_at).toISOString();
  const submissionId = data.tags?.submission_id ?? null;

  try {
    const db = await getD1Database();
    if (!db) return new Response(null, { status: 503 });
    // The signed submission tag can arrive before the send response or after a
    // timeout. Bind only an attempted send, never replace an existing message ID.
    // Atomic guards also prevent retries and late events from undoing delivery.
    await db.prepare(`
      UPDATE contact_notifications
      SET message_id = ?, status = ?, last_event_at = ?, updated_at = ?,
          next_attempt_at = NULL, last_error = NULL
      WHERE ((message_id = ? AND (? IS NULL OR submission_id = ?)) OR
             (submission_id = ? AND message_id IS NULL AND attempts > 0
              AND status IN ('sending', 'retrying', 'failed')))
        AND (last_event_at IS NULL OR last_event_at <= ?)
        AND (message_id IS NULL OR (
          status IN ('accepted', 'delayed', 'delivered')
          AND (status = 'accepted' OR ? != 'accepted')
          AND (status != 'delivered' OR ? IN ('bounced', 'complained'))
          AND (last_event_at IS NULL OR status != ? OR last_event_at < ?)
        ))
    `).bind(
      data.email_id, status, eventTime, new Date().toISOString(),
      data.email_id, submissionId, submissionId, submissionId, eventTime, status, status, status, eventTime
    ).run();
    return new Response(null, { status: 204 });
  } catch {
    // Let the provider retry. The event and exception may contain private data.
    return new Response(null, { status: 503 });
  }
}
