import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { getD1Database, type D1Database } from "@/lib/db/d1";

const privateResponse = { headers: { "Cache-Control": "private, no-store" } };

const submissionStatus = z.enum(["new", "read", "replied", "archived"]);
const submissionUpdate = z.strictObject({
  status: submissionStatus.optional(),
  priority: z.int().min(1).max(5).optional(),
}).refine(({ status, priority }) => status !== undefined || priority !== undefined);

function failure(status: number, error: string) {
  return NextResponse.json({ success: false, error }, { status, ...privateResponse });
}

function databaseFailure(method: "GET" | "PATCH" | "DELETE") {
  console.error({ type: "admin_submissions_failed", method });
  return failure(500, "Could not access submissions. Please try again.");
}

export async function GET(request: NextRequest) {
  if (!(await requireAdmin())) return failure(401, "Unauthorized");

  try {
    // Get D1 database from Cloudflare context
    const db = await getD1Database();

    if (!db) return databaseFailure("GET");

    const { searchParams } = new URL(request.url);
    try {
      return await readSubmissions(db, searchParams, true);
    } catch (error) {
      // Keep the existing inbox usable during a rolling migration. Do not mask
      // any other database error as an empty notification queue.
      if (!(error instanceof Error && /no such table: (?:main\.)?contact_notifications\b/i.test(error.message))) {
        throw error;
      }
      return await readSubmissions(db, searchParams, false);
    }
  } catch {
    return databaseFailure("GET");
  }
}

async function readSubmissions(db: D1Database, searchParams: URLSearchParams, tracked: boolean) {
  const fromSubmissions = tracked
    ? "FROM contact_submissions s LEFT JOIN contact_notifications n ON n.submission_id = s.id"
    : "FROM contact_submissions s";
  const notificationStatus = tracked ? "n.status" : "NULL";
  const needsAttention = tracked
    ? `(n.status IN ('failed', 'bounced', 'suppressed', 'complained', 'delayed', 'retrying')
       OR (n.status = 'accepted' AND julianday(n.updated_at) <= julianday('now', '-1 day'))
       OR (n.status IN ('sending', 'pending') AND julianday(n.next_attempt_at) <= julianday('now')))`
    : "0";
  const selectSubmissions = tracked
    ? `SELECT s.*, n.status AS notification_status, n.attempts AS notification_attempts,
        n.next_attempt_at AS notification_next_attempt_at, n.updated_at AS notification_updated_at,
        n.last_error AS notification_error ${fromSubmissions}`
    : `SELECT s.*, NULL AS notification_status ${fromSubmissions}`;

  const id = searchParams.get("id");

  // If an ID is provided, fetch a single submission
  if (id) {
    const submission = await db.prepare(`${selectSubmissions} WHERE s.id = ?`).bind(id).first();

    if (!submission) return failure(404, "Submission not found");

    return NextResponse.json({
      success: true,
      submissions: [submission],
      total: 1,
      limit: 1,
      offset: 0,
    }, privateResponse);
  }

  // Use the administrator's local calendar boundaries, including DST. Avoid
  // downloading a second copy of the inbox just to count its messages.
  if (searchParams.get("stats") === "1") {
    const starts = ["today", "week", "month"].map(key => searchParams.get(key));
    if (starts.some(value => !value || !Number.isFinite(Date.parse(value)))) {
      return failure(400, "Invalid date range");
    }
    const stats = await db.prepare(`
      SELECT COUNT(*) AS total,
        COUNT(CASE WHEN julianday(s.created_at) >= julianday(?) THEN 1 END) AS today,
        COUNT(CASE WHEN julianday(s.created_at) >= julianday(?) THEN 1 END) AS week,
        COUNT(CASE WHEN julianday(s.created_at) >= julianday(?) THEN 1 END) AS month,
        COUNT(CASE WHEN ${needsAttention} THEN 1 END) AS attention,
        COUNT(CASE WHEN ${notificationStatus} = 'accepted' THEN 1 END) AS accepted,
        COUNT(CASE WHEN ${notificationStatus} = 'delivered' THEN 1 END) AS delivered
      ${fromSubmissions}
    `).bind(...starts).first();
    return NextResponse.json(stats, privateResponse);
  }

  // Otherwise, fetch a list of submissions with pagination
  const limit = Number(searchParams.get("limit") || 10);
  const offset = Number(searchParams.get("offset") || 0);
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100 || !Number.isSafeInteger(offset) || offset < 0) {
    return failure(400, "Invalid pagination");
  }
  const status = searchParams.get("status");
  const search = searchParams.get("search");
  const orderBy = searchParams.get("orderBy") || "created_at";
  const order = searchParams.get("order") || "DESC";

  // Build query
  let query = selectSubmissions;
  let countQuery = `SELECT COUNT(*) AS count ${fromSubmissions}`;
  const params: unknown[] = [];
  const conditions: string[] = [];

  if (status && status !== "all") {
    if (!submissionStatus.safeParse(status).success) return failure(400, "Invalid status");
    conditions.push("s.status = ?");
    params.push(status);
  }

  const priority = searchParams.get("priority");
  if (priority && priority !== "all") {
    if (!/^[1-5]$/.test(priority)) return failure(400, "Invalid priority");
    conditions.push("s.priority = ?");
    params.push(Number(priority));
  }

  if (searchParams.get("attention") === "1") conditions.push(needsAttention);

  if (search) {
    conditions.push("(name LIKE ? OR email LIKE ? OR subject LIKE ? OR message LIKE ?)");
    const searchPattern = `%${search}%`;
    params.push(searchPattern, searchPattern, searchPattern, searchPattern);
  }

  if (conditions.length > 0) {
    const whereClause = " WHERE " + conditions.join(" AND ");
    query += whereClause;
    countQuery += whereClause;
  }

  // Validate orderBy to prevent SQL injection
  const validOrderBy = ["created_at", "updated_at", "name", "email", "subject", "status", "priority"];
  const safeOrderBy = validOrderBy.includes(orderBy) ? orderBy : "created_at";
  const safeOrder = order.toUpperCase() === "ASC" ? "ASC" : "DESC";

  query += ` ORDER BY s.${safeOrderBy} ${safeOrder}, s.id LIMIT ? OFFSET ?`;

  // Get total count
  const countResult = await db.prepare(countQuery).bind(...params).first<{ count: number }>();

  // Get submissions
  const result = await db.prepare(query).bind(...params, limit, offset).all();

  return NextResponse.json({
    success: true,
    submissions: result.results || [],
    total: countResult?.count || 0,
    limit,
    offset,
  }, privateResponse);
}

export async function PATCH(request: NextRequest) {
  if (!(await requireAdmin())) return failure(401, "Unauthorized");

  const id = new URL(request.url).searchParams.get("id")?.trim();
  if (!id) return failure(400, "Missing submission ID");
  const parsed = submissionUpdate.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return failure(400, "Provide a valid status or a priority from 1 to 5.");

  try {
    const db = await getD1Database();
    if (!db) return databaseFailure("PATCH");

    // A repeat save must not change updated_at or overwrite untouched fields.
    const { status = null, priority = null } = parsed.data;
    const result = await db.prepare(`
      UPDATE contact_submissions
      SET status = COALESCE(?, status), priority = COALESCE(?, priority), updated_at = ?
      WHERE id = ? AND (status IS NOT COALESCE(?, status) OR priority IS NOT COALESCE(?, priority))
    `).bind(status, priority, new Date().toISOString(), id, status, priority).run();
    if (!result.meta.changes) {
      const row = await db.prepare("SELECT 1 FROM contact_submissions WHERE id = ?").bind(id).first();
      if (!row) return failure(404, "Submission not found");
    }

    return NextResponse.json({ success: true, message: "Submission updated" }, privateResponse);
  } catch {
    return databaseFailure("PATCH");
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await requireAdmin())) return failure(401, "Unauthorized");

  const id = new URL(request.url).searchParams.get("id")?.trim();
  if (!id) return failure(400, "Missing submission ID");

  try {
    const db = await getD1Database();
    if (!db) return databaseFailure("DELETE");

    const result = await db.prepare("DELETE FROM contact_submissions WHERE id = ?").bind(id).run();
    if (!result.meta.changes) return failure(404, "Submission not found");
    return NextResponse.json({ success: true, message: "Submission deleted" }, privateResponse);
  } catch {
    return databaseFailure("DELETE");
  }
}
