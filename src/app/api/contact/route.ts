import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sendAdminNotification } from "@/lib/resend";
import { getD1Database } from "@/lib/db/d1";

// Contact form validation schema
const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Invalid email address"),
  subject: z.string().trim().min(2, "Subject must be at least 2 characters")
    .regex(/^[^\r\n]+$/, "Subject must fit on one line"),
  message: z.string().trim().min(10, "Message must be at least 10 characters"),
  userAgent: z.string().optional(),
  source: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json().catch(() => null);

    // Validate input
    const validationResult = contactSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          details: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, email, subject, message, userAgent, source } = validationResult.data;

    // Get client IP
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ||
               request.headers.get("x-real-ip") ||
               "unknown";

    // Generate a unique ID for this submission
    const submissionId = crypto.randomUUID();
    const timestamp = new Date().toISOString();

    // Save to D1 database
    let recorded = false;
    try {
      const db = await getD1Database();
      if (db) {
        const result = await db.prepare(`
          INSERT INTO contact_submissions (id, name, email, subject, message, status, priority, created_at, updated_at, ip_address, user_agent, source)
          VALUES (?, ?, ?, ?, ?, 'new', 1, ?, ?, ?, ?, ?)
        `).bind(
          submissionId,
          name,
          email,
          subject,
          message,
          timestamp,
          timestamp,
          ip,
          userAgent || "unknown",
          source || "website_contact_form"
        ).run();
        recorded = result.meta.changes > 0;
      }
    } catch {
      // An insert error can contain the form payload. Report only the outcome below.
      recorded = false;
    }

    // Send email notification
    const mail = await sendAdminNotification({ name, email, subject, message, timestamp });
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

// Handle OPTIONS for CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
