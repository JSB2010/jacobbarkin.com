import { expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { ingestTelemetryPayloads, toTelemetryPayload } from "../src/lib/embed/ingestion";

const schema = await Bun.file("src/lib/db/schema.sql").text();
const request = new Request("https://example.test/api/embed-analytics");
const now = "2026-12-23T12:00:00.000Z";
const legacy = {
  page_url: "https://private:password@shop.example.test:8443/work?utm_campaign=spring&code=private#token",
  page_path: "/work?code=private#token",
  referrer: "https://sender:password@ref.example.test/private?key=private#token",
  referrer_host: "ref.example.test/private",
  utm_source: "newsletter",
};

for (const channel of ["analytics", "heartbeat"]) {
  test(`${channel} strips private URL data before storing events and installations`, async () => {
    const sqlite = new Database(":memory:");
    try {
      sqlite.exec(schema);
      const db = {
        prepare(sql) {
          const statement = sqlite.query(sql);
          return { bind: (...args) => ({ run: () => statement.run(...args) }) };
        },
      };
      if (channel === "analytics") {
        db.batch = sqlite.transaction(statements => statements.map(statement => statement.run()));
      }

      const event = toTelemetryPayload(legacy, request, now, channel);
      await ingestTelemetryPayloads(db, [event]);
      const row = sqlite.query("SELECT * FROM embed_events").get();
      const installation = sqlite.query("SELECT * FROM embed_installations").get();
      expect(row).toMatchObject({
        event_name: channel === "heartbeat" ? "heartbeat" : "impression",
        page_url: "https://shop.example.test:8443/work", page_path: "/work", page_host: "shop.example.test",
        referrer: "https://ref.example.test", referrer_host: "ref.example.test",
        utm_campaign: "spring", utm_source: "newsletter",
      });
      expect(installation.last_page_url).toBe(row.page_url);
      expect(installation.last_referrer).toBe(row.referrer);
      expect(JSON.stringify([row, installation])).not.toMatch(/private|password|token/);
    } finally {
      sqlite.close();
    }
  });
}

test("rejects malformed or non-web page URLs and discards invalid referrers", () => {
  for (const page_url of ["", "invalid?private", "data:text/plain,private", "file:///private", null]) {
    expect(toTelemetryPayload({ page_url }, request, now, "analytics")).toBeNull();
  }
  expect(toTelemetryPayload({ ...legacy, referrer: "invalid" }, request, now, "analytics"))
    .toMatchObject({ referrer: null, referrer_host: null });
});
