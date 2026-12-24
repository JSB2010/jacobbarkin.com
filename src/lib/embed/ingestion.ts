import type { NextRequest } from "next/server";

import type { D1Database, D1PreparedStatement } from "@/lib/db/d1";
import {
  buildSessionFingerprint,
  deriveInstallationId,
  generateId,
  normalizeEventName,
  parseBooleanInt,
  parseNumber,
  prepareInsertEmbedEvent,
  prepareUpsertInstallation,
  truncateText,
  type EmbedTelemetryPayload,
} from "@/lib/embed/utils";

type PublicJsonPayload = Record<string, unknown> | Record<string, unknown>[];

export async function parsePublicJsonBody(request: NextRequest): Promise<PublicJsonPayload> {
  const raw = await request.text();
  if (!raw.trim()) return {};
  return JSON.parse(raw) as PublicJsonPayload;
}

function webUrl(value: unknown) {
  if (typeof value !== "string" || !value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url : null;
  } catch {
    return null;
  }
}

// Older embeds submit the full URL. Derive every stored URL field from the
// parsed URL so an extra page_path or referrer_host cannot retain query data.
export function toTelemetryPayload(
  body: Record<string, unknown>,
  request: Request,
  now: string,
  channel: "analytics" | "heartbeat"
): EmbedTelemetryPayload | null {
  const page = webUrl(body.page_url);
  if (!page) return null;
  const referrer = webUrl(body.referrer);
  const pageHost = page.hostname;
  const campaign = (key: string) => truncateText(body[key], 128) || truncateText(page.searchParams.get(key), 128);

  const ipAddress = request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0] ||
    "unknown";
  const userAgent = request.headers.get("user-agent") || "unknown";
  const siteKey = truncateText(body.site_key || body.site || body.data_site, 128);
  const installationId = truncateText(body.installation_id, 128) || deriveInstallationId(siteKey, pageHost);
  const sessionFingerprint = buildSessionFingerprint(ipAddress, userAgent, pageHost);
  const sessionId = truncateText(body.session_id, 128) || `sess_${sessionFingerprint.slice(0, 20)}`;
  const heartbeat = channel === "heartbeat";
  const eventName = normalizeEventName(body.event_name || (heartbeat ? "heartbeat" : body.event_type));

  return {
    page_url: (page.origin + page.pathname).slice(0, 2048),
    page_host: pageHost,
    page_path: page.pathname.slice(0, 1024),
    page_title: truncateText(body.page_title, 512),
    referrer: referrer?.origin ?? null,
    referrer_host: referrer?.hostname ?? null,
    utm_source: campaign("utm_source"),
    utm_medium: campaign("utm_medium"),
    utm_campaign: campaign("utm_campaign"),
    utm_term: campaign("utm_term"),
    utm_content: campaign("utm_content"),
    event_name: eventName,
    event_type: heartbeat ? "heartbeat" : truncateText(body.event_type, 32) || eventName,
    embed_version: truncateText(body.embed_version, 32),
    embed_variant: truncateText(body.embed_variant, 32),
    embed_size: truncateText(body.embed_size, 32),
    embed_theme: truncateText(body.embed_theme, 16),
    embed_position: truncateText(body.embed_position, 16),
    embed_align: truncateText(body.embed_align, 16),
    embed_instance_id: truncateText(body.embed_instance_id, 64),
    is_auto: parseBooleanInt(body.is_auto) ?? 0,
    language: truncateText(body.language, 32),
    timezone_offset: parseNumber(body.timezone_offset),
    viewport_width: parseNumber(body.viewport_width),
    viewport_height: parseNumber(body.viewport_height),
    device_type: truncateText(body.device_type, 16),
    connection_type: truncateText(body.connection_type, 16),
    installation_id: installationId,
    site_key: siteKey,
    session_id: sessionId,
    page_view_id: truncateText(body.page_view_id, 128) || `pv_${sessionId}_${Date.now()}`,
    page_group: truncateText(body.page_group, 128),
    experiment_id: truncateText(body.experiment_id, 128),
    variant_key: truncateText(body.variant_key, 128),
    rule_id: truncateText(body.rule_id, 128),
    template_id: truncateText(body.template_id, 128),
    action_type: truncateText(body.action_type, 64),
    error_code: truncateText(body.error_code, 128),
    load_ms: parseNumber(body.load_ms),
    render_ms: parseNumber(body.render_ms),
    session_fingerprint: sessionFingerprint,
    created_at: now,
  };
}

export async function ingestTelemetryPayloads(db: D1Database, payloads: EmbedTelemetryPayload[]) {
  const ids = payloads.map(() => generateId("evt"));

  if (db.batch && payloads.length > 0) {
    const statements: D1PreparedStatement[] = [];
    payloads.forEach((payload, index) => {
      statements.push(prepareInsertEmbedEvent(db, ids[index], payload));
      statements.push(prepareUpsertInstallation(db, payload));
    });
    await db.batch(statements);
    return ids;
  }

  for (let index = 0; index < payloads.length; index += 1) {
    await prepareInsertEmbedEvent(db, ids[index], payloads[index]).run();
    await prepareUpsertInstallation(db, payloads[index]).run();
  }

  return ids;
}
