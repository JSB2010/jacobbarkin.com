import { NextRequest, NextResponse } from "next/server";

import { requireAdmin } from "@/lib/admin/auth";
import { getD1Database } from "@/lib/db/d1";
import { ingestTelemetryPayloads, parsePublicJsonBody, toTelemetryPayload } from "@/lib/embed/ingestion";
import type { EmbedTelemetryPayload } from "@/lib/embed/utils";

const publicCorsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Max-Age": "86400",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: publicCorsHeaders });
}

export async function POST(request: NextRequest) {
  try {
    const db = await getD1Database();
    if (!db) {
      return NextResponse.json(
        { success: false, error: "Database not available" },
        { status: 500, headers: publicCorsHeaders }
      );
    }

    const payload = await parsePublicJsonBody(request);
    const bodies = Array.isArray(payload) ? payload : Array.isArray(payload?.events) ? payload.events : [payload];
    const telemetryPayloads: EmbedTelemetryPayload[] = [];
    let invalidCount = 0;

    for (const body of bodies) {
      const telemetryPayload = toTelemetryPayload(body || {}, request, new Date().toISOString(), "heartbeat");
      if (!telemetryPayload) {
        invalidCount += 1;
        continue;
      }

      telemetryPayloads.push(telemetryPayload);
    }

    const ids = await ingestTelemetryPayloads(db, telemetryPayloads);

    if (!ids.length) {
      return NextResponse.json(
        { success: false, error: invalidCount ? "No valid page_url values were provided" : "page_url is required" },
        { status: 400, headers: publicCorsHeaders }
      );
    }

    return NextResponse.json(
      { success: true, id: ids[0], ids, accepted: ids.length, rejected: invalidCount },
      { status: 200, headers: publicCorsHeaders }
    );
  } catch {
    console.error({ type: "embed_heartbeat_record_failed" });
    return NextResponse.json(
      { success: false, error: "Failed to record heartbeat" },
      { status: 500, headers: publicCorsHeaders }
    );
  }
}

function toNumber(value: unknown) {
  return Number(value || 0);
}

export async function GET(request: NextRequest) {
  const userId = await requireAdmin();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = await getD1Database();
    if (!db) {
      return NextResponse.json({ success: false, error: "Database not available" }, { status: 500 });
    }

    const { searchParams } = new URL(request.url);
    const limit = Math.max(1, Math.min(parseInt(searchParams.get("limit") || "50"), 250));
    const offset = Math.max(0, parseInt(searchParams.get("offset") || "0"));
    const days = Math.max(1, Math.min(parseInt(searchParams.get("days") || "30"), 365));
    const now = new Date();
    const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    const startDateStr = startDate.toISOString();
    const date24h = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
    const date7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const date30d = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const date90d = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString();

    const statsResult = await db.prepare(
      `SELECT
         COUNT(*) as total_sites,
         SUM(CASE WHEN first_seen >= ? THEN 1 ELSE 0 END) as new_sites,
         SUM(CASE WHEN last_seen >= ? THEN 1 ELSE 0 END) as active_24h,
         SUM(CASE WHEN last_seen >= ? THEN 1 ELSE 0 END) as active_7d,
         SUM(CASE WHEN last_seen >= ? THEN 1 ELSE 0 END) as active_30d,
         SUM(CASE WHEN last_seen >= ? THEN 1 ELSE 0 END) as active_90d
       FROM embed_installations`
    ).bind(startDateStr, date24h, date7d, date30d, date90d).first<{
      total_sites: number;
      new_sites: number;
      active_24h: number;
      active_7d: number;
      active_30d: number;
      active_90d: number;
    }>();

    const countResult = await db.prepare(
      `SELECT COUNT(*) as count FROM embed_installations WHERE last_seen >= ?`
    ).bind(startDateStr).first<{ count: number }>();

    const sitesResult = await db.prepare(
      `SELECT
         page_host,
         first_seen,
         last_seen,
         last_page_url,
         last_page_title,
         last_referrer,
         last_referrer_host,
         last_embed_version,
         last_embed_variant,
         last_embed_size,
         last_embed_theme,
         last_embed_position,
         last_embed_align,
         NULL as last_embed_instance_id,
         last_is_auto,
         last_language,
         last_timezone_offset,
         last_viewport_width,
         last_viewport_height,
         last_device_type,
         last_connection_type,
         heartbeat_count
       FROM embed_installations
       WHERE last_seen >= ?
       ORDER BY last_seen DESC
       LIMIT ? OFFSET ?`
    ).bind(startDateStr, limit, offset).all();

    return NextResponse.json({
      success: true,
      stats: {
        total_sites: toNumber(statsResult?.total_sites),
        new_sites: toNumber(statsResult?.new_sites),
        active_24h: toNumber(statsResult?.active_24h),
        active_7d: toNumber(statsResult?.active_7d),
        active_30d: toNumber(statsResult?.active_30d),
        active_90d: toNumber(statsResult?.active_90d),
      },
      sites: sitesResult.results || [],
      total: toNumber(countResult?.count),
      limit,
      offset,
      days,
    });
  } catch {
    console.error({ type: "embed_heartbeat_fetch_failed" });
    return NextResponse.json(
      { success: false, error: "Failed to fetch heartbeat" },
      { status: 500 }
    );
  }
}
