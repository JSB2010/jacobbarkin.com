// SQL generator only. No database connection, credentials or deployment tools.
import { aggregateEventsSql, metricColumns, metricCounters, metricKeys } from "../src/lib/embed/rollups";

function midnight(day: string) {
  const ms = Date.parse(day + "T00:00:00.000Z");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isFinite(ms) ||
      new Date(ms).toISOString().slice(0, 10) !== day) {
    throw new Error("Dates must be valid UTC calendar dates in YYYY-MM-DD format.");
  }
  return ms;
}

export function prepareEmbedRepair(start: string, end: string, repair = false) {
  const until = midnight(end);
  const days = (until - midnight(start)) / 86_400_000;
  if (days < 1 || days > 7 || until > Date.now()) {
    throw new Error("Choose one to seven completed UTC days. The end date is exclusive.");
  }

  // Only canonical date literals can reach the SQL. Require a match for every
  // existing dimension tuple and compare individual counters, not grand totals.
  const source = aggregateEventsSql.replace("?1", `'${start}'`).replace("?2", `'${end}'`);
  const unsafe = metricCounters.map(c =>
    `typeof(m.${c}) <> 'integer' OR m.${c} NOT BETWEEN 0 AND e.${c}`
  ).join("\n         OR ");
  const increase = metricCounters.map(c => `m.${c} < e.${c}`).join(" OR ");
  const common = `WITH expected AS (
${source}
), blocked AS (
  SELECT (SELECT COUNT(DISTINCT metric_date) FROM expected) <> ${days}
    OR EXISTS (SELECT 1 FROM expected WHERE date(metric_date, '+0 days') IS NOT metric_date)
    OR EXISTS (
      SELECT 1 FROM embed_daily_metrics m LEFT JOIN expected e USING (${metricKeys})
      WHERE m.metric_date >= '${start}' AND m.metric_date < '${end}'
        AND (e.metric_date IS NULL OR ${unsafe})
    ) AS unsafe
), changes AS (
  SELECT e.* FROM expected e LEFT JOIN embed_daily_metrics m USING (${metricKeys})
  WHERE m.metric_date IS NULL OR ${increase}
)`;
  if (!repair) return `${common}
SELECT unsafe AS blocked, (SELECT COUNT(*) FROM expected) AS source_groups,
       (SELECT COUNT(*) FROM changes) AS candidate_groups FROM blocked;`;

  // One atomic statement, including the safety checks. Never delete existing
  // groups or touch timestamps on rows whose counters already match.
  const updates = [...metricCounters, "updated_at"].map(c => `${c} = excluded.${c}`).join(", ");
  return `${common}
INSERT INTO embed_daily_metrics (${metricColumns})
SELECT * FROM changes WHERE NOT (SELECT unsafe FROM blocked)
ON CONFLICT (${metricKeys}) DO UPDATE SET ${updates};`;
}

if (import.meta.main) {
  const [start, end, flag, ...extra] = process.argv.slice(2);
  if (!start || !end || (flag !== undefined && flag !== "--repair") || extra.length) {
    throw new Error("Usage: bun scripts/prepare-embed-repair.ts START END [--repair]");
  }
  console.log(prepareEmbedRepair(start, end, flag === "--repair"));
}
