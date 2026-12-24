# Database

The Worker uses the `DB` binding declared in [`wrangler.jsonc`](../../wrangler.jsonc). [The SQL schema](../../src/lib/db/schema.sql) defines the tables and indexes. [The database adapter](../../src/lib/db/d1.ts) selects the Worker binding or the development SQLite connection.

## Choose the right database

| Context | Storage |
| --- | --- |
| `bun run dev:no-pull` | Development SQLite file at `.wrangler/local-d1.sqlite`, overridable with `LOCAL_D1_PATH`. Initialized from the SQL schema. |
| `bun run test:worker` | New local D1 database for the duration of the test. The `--serve` option keeps this test instance available until shutdown. |
| `node scripts/test-d1-recovery.mjs` | Two disposable local D1 databases seeded with synthetic records. No accounts, snapshots or credentials are required. |
| `bun run d1:migrate:local` | Wrangler’s persistent local D1 state. Separate from both databases above. |
| Production and ordinary version URLs | The top-level `d1_databases` entry binds `DB` to `jacobbarkin-db`. Version URLs share production data. |
| Worker Preview (`staging` in the scripts) | The `previews.d1_databases` entry binds `DB` to `jacobbarkin-staging-db`. All previews using this configuration share that database. |

Use the verified database UUID for every hosted D1 operation. Wrangler resolves the bare `DB` argument against the top-level production binding. The D1 CLI's `--preview` flag selects a different setting called `preview_database_id`. Neither selects `previews.d1_databases`.

The optional `bun run d1:pull` exports remote records and replaces the development SQLite file. It omits the original schema, so it cannot substitute for a full backup. Treat both the export and database as sensitive. Routine development and Worker tests need no remote records.

## Table responsibilities

| Tables | Purpose |
| --- | --- |
| `contact_submissions` | Private messages and their status, priority, timestamps and request metadata. |
| `contact_notifications` | Delivery attempts, retry schedule, provider message IDs and outcomes. Deleting the parent submission also deletes its notification row. |
| `embed_events`, `embed_installations`, `embed_daily_metrics` | Event history, current installation summaries and scheduled reporting aggregates. |
| `embed_sites`, `embed_templates`, `embed_rules`, `embed_custom_content` | Per-site settings, reusable content and rules evaluated for embed requests. |
| `embed_analytics`, `embed_heartbeat` | Historical records retained for reference. The release migration leaves them untouched. |

## Change a schema

Update the fresh-database schema and record migration SQL under [`migrations/`](../../migrations/). Review [the migration runner](../../scripts/migrate-d1.mjs) too. Local mode applies the bootstrap schema. Hosted mode verifies the configured account and target database metadata before applying only the additive [contact notification migration](../../migrations/2026-12-23-contact-notifications.sql). The runner rejects omitted targets and the old `--remote` flag. It never rebuilds historical metrics or installation records.

Run `bun run d1:migrate:local` on representative local state. Check that existing data survives and that a second run produces the expected counts. Run `bun run test:recovery` to rehearse the release migration twice and verify both records and metadata. After verifying the target and capturing a checkpoint, use `bun run d1:migrate staging` or `bun run d1:migrate production` for the approved environment. Run the Worker test suite separately to check a fresh database. Treat production migration as a separate operation and follow the [deployment guide](../DEPLOYMENT.md).

## Rehearse recovery locally

After installing the locked dependencies, run the following command at the repository root.

```sh
node scripts/test-d1-recovery.mjs
```

The [drill](../../scripts/test-d1-recovery.mjs) checks both configured targets offline. It simulates hosted commands in memory and confirms that a mismatched name or UUID stops the migration. It then creates a private temporary directory with its own Wrangler configuration and random database IDs. All actual database commands use `--local`. The emulator needs permission to listen on loopback. The test takes no target or file arguments.

1. Load the checked-in schema and populate every application table, including pending and delivered notifications.
2. Export schema and data to SQL. Delete a synthetic submission and verify the corresponding notification disappears.
3. Import the backup into the second empty database. Compare table definitions, indexes and all row values against the checkpoint. Run `PRAGMA quick_check` and `PRAGMA foreign_key_check`. Verify the original database still reflects the deletion.

The test removes its private state on success or failure. Add a fixture when adding a table. This exercises SQL recovery locally. Hosted Time Travel, access to the actual backups and production recovery duration require separate verification.

## Prepare a hosted backup

These are manual operations for an authorized operator. Run them in a private Bash session from the repository root, outside CI. Use an account with the required D1 permissions. Disable shell tracing and keep tokens in the credential manager. Never attach snapshots, signed download URLs, contact records or Wrangler logs to a pull request, CI artifact or support ticket.

### Confirm the target

Start with the intended environment. Change `target` deliberately for production. The [target check](../../scripts/check-d1-target.mjs) pins the account, Worker and both database bindings independently of the Wrangler configuration. The first check returns the selected UUID offline. The second compares its UUID and name with Cloudflare's read-only database metadata. Stop on any discrepancy.

```bash
set -euo pipefail
set +x
umask 077
target=staging
config=wrangler.jsonc
wrangler=./node_modules/.bin/wrangler
database=$(node scripts/check-d1-target.mjs "$target" --uuid)
readonly target config database
verify_target() {
  "$wrangler" d1 info "$database" --config "$config" --json |
    node scripts/check-d1-target.mjs "$target" --info-stdin
}
verify_target
```

In Cloudflare, confirm the `DB` binding and deployment version for the selected Worker or Preview. Record the UTC time, version, database UUID and incident or release reference in the private change record. If the binding was intentionally replaced, review the new UUID independently before updating the pins.

### Capture a checkpoint for the notification migration

After confirming the target, save the current D1 Time Travel bookmark, database UUID, UTC time, baseline counts and active Worker version privately outside the checkout. Verify that the bookmark is present and retain it through the release window. The notification migration uses Wrangler’s `--command` query path to create an empty table and index. It leaves existing rows alone. Verify the table, index and existing submission count after applying it. If the application needs to roll back, the previous Worker can ignore the new table.

### Export a full backup for longer retention

Schedule a maintenance window. A remote SQL export can interrupt database queries. Pause writes from every deployment using the selected database. For production, include scheduled contact retries and embed rollups, and account for in-flight mail and webhook retries. Record baseline table and row counts. Use an existing access-controlled encrypted directory outside the checkout for `D1_BACKUP_ROOT`. Wrangler can print a temporary signed URL during export. Keep the terminal private.

```bash
verify_target
backup=$(mktemp -d "${D1_BACKUP_ROOT:?Select private encrypted backup storage}/${target}-XXXXXXXX")
"$wrangler" d1 time-travel info "$database" --config "$config" --json > "$backup/bookmark.json"
"$wrangler" d1 export "$database" --config "$config" --remote --output "$backup/full.sql"
test -s "$backup/full.sql"
(cd "$backup" && shasum -a 256 full.sql bookmark.json > SHA256SUMS && shasum -a 256 -c SHA256SUMS)
```

Keep the bookmark and checksum with the protected backup and record their location privately. Check the [Time Travel retention window](https://developers.cloudflare.com/d1/reference/time-travel/) for the account before relying on the bookmark. Verify the export by restoring it in an approved, isolated recovery environment. Keep real data out of regular staging, development and CI. Apply the same retention and access controls to the recovery copy and securely remove it after verification.

## Restore and verify

1. **Choose the scope.** A code rollback leaves D1 records untouched. For a few missing rows, prefer a reviewed, selective repair from an isolated recovery copy. For a whole-database incident, identify the last known good checkpoint and the writes that would be lost. Obtain approval for the specific target and recovery point.
2. **Preserve the current state.** Pause writers and scheduled jobs, confirm the target again, and take a separate pre-restore backup and bookmark. Keep the earlier good checkpoint intact. Select a Worker version compatible with the restored schema.
3. **Choose one recovery method.** Within retention, use the approved bookmark below. This operation overwrites the selected database and interrupts running queries. Record the previous bookmark returned by Cloudflare for reversal. For a SQL backup, first verify its checksum with `shasum -a 256 -c SHA256SUMS` inside the backup directory. Use [D1 import](https://developers.cloudflare.com/d1/best-practices/import-export-data/) into a new empty isolated recovery database. Verify its UUID and absence of live bindings before import. Never import a full dump over the live database. Review any eventual binding switch separately.

```bash
verify_target
"$wrangler" d1 time-travel restore "$database" --config "$config" --bookmark="${RECOVERY_BOOKMARK:?Supply the approved known-good bookmark}"
```

4. **Validate before resuming writes.** Confirm the restored UUID, timestamp, schema and counts against the selected checkpoint. The example below targets an in-place restore. For a separate recovery copy, run the same SQL against the verified recovery database directly. The first check should return `ok` and the second should return no violations. Compare submission and queue counts by status, event totals by date, active rules and template counts. On a checkpoint from before the [notification migration](../../migrations/2026-12-23-contact-notifications.sql), expect the queue table to be absent.

```bash
verify_target
"$wrangler" d1 execute "$database" --config "$config" --remote --command \
  "PRAGMA quick_check; PRAGMA foreign_key_check; SELECT status, COUNT(*) FROM contact_submissions GROUP BY status;"
```

5. **Reconcile delivery before restarting cron.** Compare restored queue entries with provider records, including sends and delivery events after the checkpoint. Resolve uncertain attempts before allowing retries. Preserve submission IDs and confirmed outcomes. Do not enqueue historical messages or replay real email as a test.
6. **Resume and monitor.** Verify the serving Worker version, `/api/healthz` database status, admin access and an embed rule lookup. Resume writes and schedules only after reconciliation. Follow [monitoring](../MONITORING.md) through the next rollup and notification run. Record downtime and residual data loss. For a failed verification, keep writers paused, retain the evidence and reassess the pre-restore bookmark with the owner.
