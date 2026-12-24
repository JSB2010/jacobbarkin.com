import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextRequest, NextResponse } from "next/server";
import { parseContactRequest } from "@/lib/contact/guard";
import { notify, recordSubmission } from "@/lib/contact/delivery";
import { getD1Database, type D1Database } from "@/lib/db/d1";
import type { MailBindings } from "@/lib/resend";

export async function POST(request: NextRequest) {
  try {
    const parsed = await parseContactRequest(request);
    if ("response" in parsed) return parsed.response;
    const { name, email, subject, message, userAgent, source } = parsed.data;
    const ip = request.headers.get("cf-connecting-ip") || "unknown";

    const submissionId = crypto.randomUUID();
    const timestamp = new Date().toISOString();
    const notification = { submissionId, name, email, subject, message, timestamp };
    let recorded = false;
    let queue: D1Database | null = null;
    try {
      const db = await getD1Database();
      if (db) {
        const insert = db.prepare(`
          INSERT INTO contact_submissions (id, name, email, subject, message, status, priority, created_at, updated_at, ip_address, user_agent, source)
          VALUES (?, ?, ?, ?, ?, 'new', 1, ?, ?, ?, ?, ?)
        `).bind(
          submissionId, name, email, subject, message, timestamp, timestamp,
          ip, userAgent || "unknown", source || "website_contact_form"
        );
        const result = await recordSubmission(db, insert, notification);
        recorded = result.recorded;
        if (result.tracked) queue = db;
      }
    } catch {
      // An insert error can contain the form payload. Report only the outcome below.
      recorded = false;
    }

    const bindings: MailBindings = {
      ADMIN_EMAIL: process.env.ADMIN_EMAIL,
      CONTACT_MAIL_SOURCE: process.env.CONTACT_MAIL_SOURCE,
      RESEND_API_KEY: process.env.RESEND_API_KEY,
    };
    if (bindings.CONTACT_MAIL_SOURCE === "secrets-store") {
      const context = await getCloudflareContext({ async: true }).catch(() => null);
      bindings.CONTACT_MAIL_KEY = (context?.env as MailBindings | undefined)?.CONTACT_MAIL_KEY;
    }

    const mail = await notify(notification, bindings, queue);
    const event = {
      type: "contact_submission",
      submissionId,
      recorded,
      ...(mail.success
        ? { notification: "accepted", messageId: mail.messageId }
        : { notification: "failed", code: mail.code, status: mail.status }),
    };
    if (recorded && mail.success) console.info(event);
    else console.error(event);

    if (!recorded && !mail.success) {
      return NextResponse.json(
        { success: false, error: "Couldn’t save your message. Please try again or email me directly." },
        { status: 503 }
      );
    }

    return NextResponse.json({
      success: true,
      id: submissionId,
      message: "Thank you for your message. We'll get back to you soon!",
    });
  } catch {
    console.error({ type: "contact_request_error" });
    return NextResponse.json(
      {
        success: false,
        error: "An error occurred while processing your request",
      },
      { status: 500 }
    );
  }
}
