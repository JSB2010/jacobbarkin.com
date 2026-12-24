import { afterEach, beforeEach, expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { rebuildEmbedDailyMetrics } from "../src/lib/embed/rollups";
import { prepareEmbedRepair } from "./prepare-embed-repair";

const schema = await Bun.file("src/lib/db/schema.sql").text();
let sqlite;
let db;

beforeEach(() => {
  sqlite = new Database(":memory:");
  sqlite.exec(schema);
  db = {
    prepare(sql) {
      const statement = sqlite.query(sql);
      return {
        bind: (...args) => ({
          first: () => statement.get(...args),
          run: () => ({ meta: statement.run(...args) }),
        }),
      };
    },
    batch: sqlite.transaction(statements => statements.map(statement => statement.run())),
  };
});
afterEach(() => sqlite.close());

function impression(timestamp) {
  sqlite.query(`INSERT INTO embed_events
    (id, installation_id, session_id, page_view_id, page_url, event_name, event_type, created_at)
    VALUES (?, 'test', 'session', 'page', 'https://example.test/', 'impression', 'impression', ?)`)
    .run(crypto.randomUUID(), timestamp);
}

const totals = () => sqlite.query("SELECT metric_date, impressions FROM embed_daily_metrics ORDER BY metric_date").all();
const rollup = timestamp => rebuildEmbedDailyMetrics(db, { now: new Date(timestamp), lookbackHours: 96 });

test("the entire oldest UTC date survives repeated runs and leaving the time window", async () => {
  impression("2026-12-19 00:00:00"); // SQLite's datetime('now') format
  impression("2026-12-19T02:00:00.000Z");
  impression("2026-12-19T23:00:00.000Z");
  impression("2026-12-20T00:00:00.000Z");
  const expected = [
    { metric_date: "2026-12-19", impressions: 3 },
    { metric_date: "2026-12-20", impressions: 1 },
  ];
  for (const hour of ["00:00", "15:30", "23:45"]) {
    const summary = await rollup(`2026-12-23T${hour}:00.000Z`);
    expect(summary).toMatchObject({ metricStartDate: "2026-12-19", sourceEvents: 4, rebuiltRows: 2 });
    expect(totals()).toEqual(expected);
  }
  expect(await rollup("2026-12-24T00:00:00.000Z")).toMatchObject({ sourceEvents: 1, rebuiltRows: 1 });
  expect(totals()).toEqual(expected);
});

test("a failed replacement preserves the previous totals and the next run catches up", async () => {
  impression("2026-12-22T12:00:00.000Z");
  await rollup("2026-12-23T12:00:00.000Z");
  impression("2026-12-22T13:00:00.000Z");
  sqlite.exec(`CREATE TRIGGER interrupt_rebuild BEFORE INSERT ON embed_daily_metrics
               BEGIN SELECT RAISE(ABORT, 'interrupted'); END`);
  await expect(rollup("2026-12-23T12:15:00.000Z")).rejects.toThrow("interrupted");
  expect(totals()).toEqual([{ metric_date: "2026-12-22", impressions: 1 }]);
  sqlite.exec("DROP TRIGGER interrupt_rebuild");
  await rollup("2026-12-23T12:30:00.000Z");
  expect(totals()).toEqual([{ metric_date: "2026-12-22", impressions: 2 }]);
});

const check = (start, end) => sqlite.query(prepareEmbedRepair(start, end)).get();
const repair = (start, end) => sqlite.query(prepareEmbedRepair(start, end, true)).run().changes;
const snapshot = () => sqlite.query("SELECT * FROM embed_daily_metrics ORDER BY metric_date, installation_id").all();

test("historical repair raises only deficient groups inside the bounded UTC dates", () => {
  impression("2024-02-27T23:59:59Z");
  impression("2024-02-28 00:00:00");
  impression("2024-02-28T13:00:00Z");
  impression("2024-02-29T23:59:59.999Z");
  impression("2024-03-01T00:00:00Z");
  sqlite.exec(`INSERT INTO embed_daily_metrics (metric_date, installation_id, impressions, updated_at)
               VALUES ('2024-02-27','test',42,'untouched'), ('2024-02-28','test',1,'old'),
                      ('2024-03-01','test',8,'untouched')`);
  const range = ["2024-02-28", "2024-03-01"];
  const original = snapshot();
  expect(check(...range)).toEqual({ blocked: 0, source_groups: 2, candidate_groups: 2 });
  expect(snapshot()).toEqual(original);
  expect(repair(...range)).toBe(2);
  expect(totals().map(row => row.impressions)).toEqual([42, 2, 1, 8]);
  expect(check(...range).candidate_groups).toBe(0);
  expect(repair(...range)).toBe(0);
  expect(snapshot()[0]).toEqual(original[0]);
  expect(snapshot().at(-1)).toEqual(original.at(-1));
});

test("healthy groups retain their exact values, including their update time", async () => {
  impression("2024-04-04T05:10:00Z");
  await rollup("2024-04-05T00:00:00Z");
  sqlite.exec("UPDATE embed_daily_metrics SET updated_at = 'original'");
  const original = snapshot();
  expect(check("2024-04-04", "2024-04-05")).toEqual({ blocked: 0, source_groups: 1, candidate_groups: 0 });
  expect(repair("2024-04-04", "2024-04-05")).toBe(0);
  expect(snapshot()).toEqual(original);
});

test("missing raw dates block the entire repair, including previously healthy dates", () => {
  const range = ["2024-01-01", "2024-01-03"];
  expect(check(...range)).toEqual({ blocked: 1, source_groups: 0, candidate_groups: 0 });
  expect(repair(...range)).toBe(0);
  impression("2024-01-01T00:00:00Z");
  sqlite.exec("INSERT INTO embed_daily_metrics(metric_date,installation_id,impressions) VALUES ('2024-01-02','test',30)");
  const original = snapshot();
  expect(check(...range).blocked).toBe(1);
  expect(repair(...range)).toBe(0);
  expect(snapshot()).toEqual(original);
});

for (const [problem, change] of [
  ["one counter exceeds the raw count", "clicks=1"],
  ["a dimension is missing from raw events", "page_host='unmatched.example'"],
  ["a stored count is unknown", "loads=NULL"],
]) {
  test(`rechecks before writing if ${problem}`, () => {
    const range = ["2024-01-01", "2024-01-02"];
    impression("2024-01-01T00:00:00Z");
    sqlite.exec("INSERT INTO embed_daily_metrics(metric_date,installation_id,impressions) VALUES ('2024-01-01','test',0)");
    expect(check(...range).blocked).toBe(0);
    const generated = prepareEmbedRepair(...range, true);
    sqlite.exec("UPDATE embed_daily_metrics SET " + change);
    const original = snapshot();
    expect(check(...range).blocked).toBe(1);
    expect(sqlite.query(generated).run().changes).toBe(0);
    expect(snapshot()).toEqual(original);
  });
}

test("requires valid, ordered and bounded UTC dates before emitting any SQL", () => {
  for (const [start, end] of [
    ["", ""], ["2023-02-29", "2023-03-01"], ["2024-04-01", "2024-04-02T00:00:00Z"],
    ["2024-04-01", "2024-04-01"], ["2024-04-02", "2024-04-01"],
    ["2024-04-01", "2024-04-09"], ["9999-04-01", "9999-04-02"],
  ]) {
    expect(() => prepareEmbedRepair(start, end, true)).toThrow();
  }
  expect(check("2024-04-01", "2024-04-08").blocked).toBe(1);
});
