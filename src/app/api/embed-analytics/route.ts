import { NextRequest, NextResponse } from "next/server";

import { requireAdmin } from "@/lib/admin/auth";
import { getD1Database } from "@/lib/db/d1";
import { ingestTelemetryPayloads, parsePublicJsonBody, toTelemetryPayload } from "@/lib/embed/ingestion";
import type { EmbedTelemetryPayload } from "@/lib/embed/utils";

type AggregateRow = {
  impressions: number;
  clicks: number;
};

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
      const telemetryPayload = toTelemetryPayload(body || {}, request, new Date().toISOString(), "analytics");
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
    console.error({ type: "embed_analytics_record_failed" });
    return NextResponse.json(
      { success: false, error: "Failed to record analytics" },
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
    const database = db;

    const { searchParams } = new URL(request.url);
    const limit = Math.max(1, Math.min(parseInt(searchParams.get("limit") || "100"), 250));
    const offset = Math.max(0, parseInt(searchParams.get("offset") || "0"));
    const days = Math.max(1, Math.min(parseInt(searchParams.get("days") || "30"), 365));
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    const startDateStr = startDate.toISOString();

    const result = await database.prepare(
      `SELECT *
       FROM embed_events
       WHERE created_at >= ?
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`
    ).bind(startDateStr, limit, offset).all();

    const countResult = await database.prepare(
      `SELECT COUNT(*) as count FROM embed_events WHERE created_at >= ?`
    ).bind(startDateStr).first<{ count: number }>();

    const statsResult = await database.prepare(
      `SELECT
         SUM(CASE WHEN event_name = 'impression' THEN 1 ELSE 0 END) as impressions,
         SUM(CASE WHEN event_name = 'click' THEN 1 ELSE 0 END) as clicks,
         COUNT(DISTINCT page_url) as unique_pages,
         COUNT(DISTINCT page_host) as unique_domains,
         COUNT(DISTINCT session_id) as unique_visitors,
         SUM(CASE WHEN is_auto = 1 AND event_name = 'impression' THEN 1 ELSE 0 END) as auto_impressions,
         SUM(CASE WHEN is_auto = 1 AND event_name = 'click' THEN 1 ELSE 0 END) as auto_clicks
       FROM embed_events
       WHERE created_at >= ?`
    ).bind(startDateStr).first<{
      impressions: number;
      clicks: number;
      unique_pages: number;
      unique_domains: number;
      unique_visitors: number;
      auto_impressions: number;
      auto_clicks: number;
    }>();

    async function topBy(column: string, fallback: string) {
      const result = await database.prepare(
        `SELECT
           COALESCE(NULLIF(${column}, ''), ?) as value,
           SUM(CASE WHEN event_name = 'impression' THEN 1 ELSE 0 END) as impressions,
           SUM(CASE WHEN event_name = 'click' THEN 1 ELSE 0 END) as clicks
         FROM embed_events
         WHERE created_at >= ?
         GROUP BY COALESCE(NULLIF(${column}, ''), ?)
         ORDER BY impressions DESC, clicks DESC
         LIMIT 10`
      ).bind(fallback, startDateStr, fallback).all<AggregateRow & { value: string }>();
      return result.results || [];
    }

    const [topPagesRaw, topReferrersRaw, topDomainsRaw, topVariantsRaw, topDevicesRaw, topCampaignsRaw, topVersionsRaw] = await Promise.all([
      topBy("page_url", "(unknown)"),
      topBy("referrer", "(direct)"),
      topBy("page_host", "(unknown)"),
      topBy("embed_variant", "(unknown)"),
      topBy("device_type", "(unknown)"),
      topBy("utm_campaign", "(none)"),
      topBy("embed_version", "(unknown)"),
    ]);

    const impressions = toNumber(statsResult?.impressions);
    const clicks = toNumber(statsResult?.clicks);
    const mapRows = <T extends string>(rows: (AggregateRow & { value: string })[], key: T) =>
      rows.map((row) => ({
        [key]: row.value,
        impressions: toNumber(row.impressions),
        clicks: toNumber(row.clicks),
      }));

    return NextResponse.json({
      success: true,
      analytics: result.results || [],
      total: toNumber(countResult?.count),
      stats: {
        impressions,
        clicks,
        unique_pages: toNumber(statsResult?.unique_pages),
        unique_domains: toNumber(statsResult?.unique_domains),
        unique_visitors: toNumber(statsResult?.unique_visitors),
        ctr: impressions > 0 ? clicks / impressions : 0,
        auto_impressions: toNumber(statsResult?.auto_impressions),
        auto_clicks: toNumber(statsResult?.auto_clicks),
      },
      top_pages: mapRows(topPagesRaw, "page_url"),
      top_referrers: mapRows(topReferrersRaw, "referrer"),
      top_domains: mapRows(topDomainsRaw, "page_host"),
      top_variants: mapRows(topVariantsRaw, "embed_variant"),
      top_devices: mapRows(topDevicesRaw, "device_type"),
      top_campaigns: mapRows(topCampaignsRaw, "utm_campaign"),
      top_versions: mapRows(topVersionsRaw, "embed_version"),
      limit,
      offset,
      days,
    });
  } catch {
    console.error({ type: "embed_analytics_fetch_failed" });
    return NextResponse.json(
      { success: false, error: "Failed to fetch analytics" },
      { status: 500 }
    );
  }
}
