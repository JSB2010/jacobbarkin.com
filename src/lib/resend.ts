import { Resend } from "resend";
import { z } from "zod";

// The request route and the scheduled Worker pass their own bindings. The
// scheduled handler runs outside Next's request context.
export interface MailBindings {
  ADMIN_EMAIL?: string;
  RESEND_API_KEY?: string;
  CONTACT_MAIL_SOURCE?: string;
  CONTACT_MAIL_KEY?: { get(): Promise<string> };
}

export interface Notification {
  submissionId: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  timestamp: string;
}

type Outcome =
  | { success: true; messageId: string }
  | { success: false; code: string; status?: number };

// Provider responses can include submitted data. Log only recognized categories,
// never the raw provider message, response body or thrown error.
const providerCode = z.enum([
  "validation_error", "missing_api_key", "invalid_api_key", "restricted_api_key",
  "suspended_api_key", "invalid_permission", "invalid_access", "invalid_from_address",
  "email_above_quota", "monthly_quota_exceeded", "daily_quota_exceeded",
  "rate_limit_exceeded", "application_error", "service_unavailable", "internal_server_error",
  "invalid_idempotent_request", "concurrent_idempotent_requests", "provider_error",
]).catch("provider_error");
const providerStatus = z.number().int().min(400).max(599).optional().catch(undefined);

export async function sendAdminNotification(data: Notification, env: MailBindings): Promise<Outcome> {
  let key;
  try {
    // Never retry release mail with the legacy credential.
    key = env.CONTACT_MAIL_SOURCE === "secrets-store"
      ? (await env.CONTACT_MAIL_KEY?.get())?.trim()
      : env.RESEND_API_KEY?.trim();
  } catch {
    return { success: false, code: "credential_unavailable" };
  }
  if (!key) return { success: false, code: "missing_api_key" };
  const to = z.email().safeParse(env.ADMIN_EMAIL?.trim() ?? "jacobsamuelbarkin@gmail.com");
  if (!to.success) return { success: false, code: "invalid_admin_email" };

  // Leave time for the form to acknowledge a saved submission if Resend stalls.
  const signal = AbortSignal.timeout(8000);
  try {
    const { data: result, error } = await new Resend(key).emails.send({
      from: "Jacob Barkin <contact@jacobbarkin.com>",
      to: to.data,
      replyTo: data.email,
      tags: [{ name: "submission_id", value: data.submissionId }],
      subject: "New Contact Form Submission: " + data.subject,
      html: getAdminNotificationHtml(data),
      text: getAdminNotificationText(data),
    }, { signal, idempotencyKey: "contact/" + data.submissionId });

    if (signal.aborted) return { success: false, code: "timeout" };
    if (error) {
      return {
        success: false,
        code: providerCode.parse(error.name),
        status: providerStatus.parse(error.statusCode),
      };
    }
    const messageId = z.uuid().safeParse(result?.id);
    return messageId.success
      ? { success: true, messageId: messageId.data }
      : { success: false, code: "invalid_provider_response" };
  } catch {
    return { success: false, code: signal.aborted ? "timeout" : "send_exception" };
  }
}

function escapeHtml(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

// HTML template for admin notification - email-friendly styling
function getAdminNotificationHtml(data: Notification): string {
  const formattedDate = new Date(data.timestamp).toLocaleString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
    timeZoneName: 'short'
  });

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Contact Form Submission</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f3f4f6;">
    <tr>
      <td style="padding: 40px 20px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto;">

          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); padding: 32px 40px; border-radius: 12px 12px 0 0; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 600;">📬 New Contact Form Submission</h1>
              <p style="margin: 8px 0 0; color: rgba(255,255,255,0.9); font-size: 14px;">${formattedDate}</p>
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="background-color: #ffffff; padding: 40px; border-radius: 0 0 12px 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">

              <!-- Contact Info Card -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f8fafc; border-radius: 8px; margin-bottom: 24px;">
                <tr>
                  <td style="padding: 20px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="padding-bottom: 12px; border-bottom: 1px solid #e2e8f0;">
                          <span style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; font-weight: 600;">From</span>
                          <p style="margin: 4px 0 0; font-size: 16px; color: #1e293b; font-weight: 600;">${escapeHtml(data.name)}</p>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding-top: 12px;">
                          <span style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; font-weight: 600;">Email</span>
                          <p style="margin: 4px 0 0;"><a href="mailto:${escapeHtml(data.email)}" style="font-size: 16px; color: #3b82f6; text-decoration: none;">${escapeHtml(data.email)}</a></p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Subject -->
              <div style="margin-bottom: 24px;">
                <span style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; font-weight: 600;">Subject</span>
                <p style="margin: 8px 0 0; font-size: 18px; color: #1e293b; font-weight: 600;">${escapeHtml(data.subject)}</p>
              </div>

              <!-- Message -->
              <div style="margin-bottom: 24px;">
                <span style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; font-weight: 600;">Message</span>
                <div style="margin-top: 12px; padding: 20px; background-color: #f8fafc; border-left: 4px solid #3b82f6; border-radius: 0 8px 8px 0;">
                  <p style="margin: 0; font-size: 15px; line-height: 1.7; color: #334155; white-space: pre-wrap;">${escapeHtml(data.message)}</p>
                </div>
              </div>

              <!-- Reply Button -->
              <table role="presentation" cellspacing="0" cellpadding="0" style="margin: 32px 0;">
                <tr>
                  <td style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); border-radius: 8px;">
                    <a href="mailto:${escapeHtml(data.email)}?subject=${encodeURIComponent("Re: " + data.subject)}" style="display: inline-block; padding: 14px 28px; color: #ffffff; font-size: 15px; font-weight: 600; text-decoration: none;">Reply to ${escapeHtml(data.name)}</a>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Footer Branding -->
          <tr>
            <td style="padding: 24px; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #94a3b8;">Sent from <a href="https://jacobbarkin.com" style="color: #3b82f6; text-decoration: none;">jacobbarkin.com</a></p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// Plain text template for admin notification
function getAdminNotificationText(data: Notification): string {
  return `New Contact Form Submission

From: ${data.name} (${data.email})
Subject: ${data.subject}

Message:
${data.message}

---
Submitted: ${data.timestamp}`;
}
