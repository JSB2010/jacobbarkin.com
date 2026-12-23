# Database

The Worker uses the `DB` binding declared in [`wrangler.jsonc`](../../wrangler.jsonc). [The SQL schema](../../src/lib/db/schema.sql) defines the tables and indexes. [The database adapter](../../src/lib/db/d1.ts) selects the Worker binding or the development SQLite connection.

## Choose the right database

| Context | Storage |
| --- | --- |
| `bun run dev:no-pull` | Development SQLite file at `.wrangler/local-d1.sqlite`, overridable with `LOCAL_D1_PATH`. Initialized from the SQL schema. |
| `bun run test:worker` | New local D1 database for the duration of the test. The `--serve` option keeps this test instance available until shutdown. |
| `bun run d1:migrate:local` | Wrangler’s persistent local D1 state. Separate from both databases above. |
| Deployed Worker | The D1 database selected by its runtime binding. Check the target before any write, including a preview. |

The optional `bun run d1:pull` exports remote records and replaces the development SQLite file. Treat both the SQL export and database as sensitive. Routine development and Worker tests need no remote records.

## Table responsibilities

| Tables | Purpose |
| --- | --- |
| `contact_submissions` | Private messages and their status, priority, timestamps and request metadata. |
| `embed_events`, `embed_installations`, `embed_daily_metrics` | Event history, current installation summaries and scheduled reporting aggregates. |
| `embed_sites`, `embed_templates`, `embed_rules`, `embed_custom_content` | Per-site settings, reusable content and rules evaluated for embed requests. |
| `embed_analytics`, `embed_heartbeat` | Historical records read by the upgrade script when backfilling the current tables. |

## Change a schema

Update the fresh-database schema and record migration SQL under [`migrations/`](../../migrations/). Review [`scripts/migrate-d1.mjs`](../../scripts/migrate-d1.mjs) too. It applies the schema, adds specific missing columns, backfills events and rebuilds aggregates. It does not automatically execute every file in the migrations directory.

Run `bun run d1:migrate:local` on representative local state. Check that existing data survives and that a second run produces the expected counts. Run the Worker test suite separately to check a fresh database. Treat production migration as a separate operation and follow the [deployment guide](../DEPLOYMENT.md).
