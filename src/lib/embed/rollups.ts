import type { D1Database } from "../db/d1";

type EmbedRollupOptions = {
  lookbackHours?: number;
  now?: Date;
};

type RollupSummary = {
  lookbackHours: number;
  metricStartDate: string;
  sourceEvents: number;
  rebuiltRows: number;
};

function normalizeLookbackHours(value: number | undefined) {
  if (!Number.isFinite(value) || !value) {
    return 96;
  }

  return Math.max(1, Math.min(Math.floor(value), 24 * 30));
}

// The offline historical repair must use the same dimensions, counters and
// UTC date range as the scheduled rollup. Bind start inclusive and end exclusive.
export const metricKeys = `metric_date, installation_id, page_host, page_group, embed_variant,
  embed_version, device_type, is_auto, rule_id, template_id, experiment_id, variant_key`;
export const metricCounters = [
  "loads", "impressions", "clicks", "heartbeats", "errors", "replacement_applied", "replacement_skipped",
] as const;
export const metricColumns = [metricKeys, ...metricCounters, "updated_at"].join(", ");
export const aggregateEventsSql = `SELECT
  substr(created_at, 1, 10) AS metric_date,
  installation_id,
  COALESCE(page_host, '') AS page_host,
  COALESCE(page_group, '') AS page_group,
  COALESCE(embed_variant, '') AS embed_variant,
  COALESCE(embed_version, '') AS embed_version,
  COALESCE(device_type, '') AS device_type,
  COALESCE(is_auto, 0) AS is_auto,
  COALESCE(rule_id, '') AS rule_id,
  COALESCE(template_id, '') AS template_id,
  COALESCE(experiment_id, '') AS experiment_id,
  COALESCE(variant_key, '') AS variant_key,
  SUM(CASE WHEN event_name = 'load' THEN 1 ELSE 0 END) AS loads,
  SUM(CASE WHEN event_name = 'impression' THEN 1 ELSE 0 END) AS impressions,
  SUM(CASE WHEN event_name = 'click' THEN 1 ELSE 0 END) AS clicks,
  SUM(CASE WHEN event_name = 'heartbeat' THEN 1 ELSE 0 END) AS heartbeats,
  SUM(CASE WHEN event_name = 'error' THEN 1 ELSE 0 END) AS errors,
  SUM(CASE WHEN event_name = 'replacement_applied' THEN 1 ELSE 0 END) AS replacement_applied,
  SUM(CASE WHEN event_name = 'replacement_skipped' THEN 1 ELSE 0 END) AS replacement_skipped,
  datetime('now') AS updated_at
FROM embed_events
WHERE created_at >= ?1 AND created_at < ?2
GROUP BY
  substr(created_at, 1, 10),
  installation_id,
  COALESCE(page_host, ''),
  COALESCE(page_group, ''),
  COALESCE(embed_variant, ''),
  COALESCE(embed_version, ''),
  COALESCE(device_type, ''),
  COALESCE(is_auto, 0),
  COALESCE(rule_id, ''),
  COALESCE(template_id, ''),
  COALESCE(experiment_id, ''),
  COALESCE(variant_key, '')`;

export async function rebuildEmbedDailyMetrics(db: Required<D1Database>, options: EmbedRollupOptions = {}): Promise<RollupSummary> {
  const lookbackHours = normalizeLookbackHours(options.lookbackHours);
  const now = options.now ?? new Date();
  const windowStart = new Date(now.getTime() - lookbackHours * 60 * 60 * 1000);
  // Replace entire UTC days. A date prefix includes both ISO and SQLite
  // timestamps from midnight through the oldest day's final cron run.
  const metricStartDate = windowStart.toISOString().slice(0, 10);

  const metricEndDate = new Date(now.getTime() + 86_400_000).toISOString().slice(0, 10);

  const sourceEvents = await db.prepare(
    "SELECT COUNT(*) AS count FROM embed_events WHERE created_at >= ? AND created_at < ?"
  ).bind(metricStartDate, metricEndDate).first<{ count: number }>();

  const clearWindow = db.prepare(
    "DELETE FROM embed_daily_metrics WHERE metric_date >= ? AND metric_date < ?"
  ).bind(metricStartDate, metricEndDate);

  const replaceWindow = db.prepare(
    `INSERT INTO embed_daily_metrics (${metricColumns}) ${aggregateEventsSql}`
  ).bind(metricStartDate, metricEndDate);

  // D1 rolls back both writes if the replacement fails.
  await db.batch([clearWindow, replaceWindow]);

  const rebuiltRows = await db.prepare(
    `SELECT COUNT(*) AS count
     FROM embed_daily_metrics
     WHERE metric_date >= ? AND metric_date < ?`
  ).bind(metricStartDate, metricEndDate).first<{ count: number }>();

  return {
    lookbackHours,
    metricStartDate,
    sourceEvents: Number(sourceEvents?.count || 0),
    rebuiltRows: Number(rebuiltRows?.count || 0),
  };
}
