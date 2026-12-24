# Recover historical embed totals

The older scheduled rollup could replace a full UTC day with only the portion after the lookback cutoff. The corrected schedule rebuilds entire days within its lookback. Older daily reports can still show low counts even when the underlying events remain intact.

## Prepare a review

Use the [offline generator](../../scripts/prepare-embed-repair.ts) to print SQL. It never connects to a database, reads credentials or invokes a deployment tool. Run it from the checkout with the [corrected rollup](../../src/lib/embed/rollups.ts). No database access is needed to generate or test the SQL.

```sh
bun --no-env-file test scripts/test-embed-rollups.test.js
bun --no-env-file scripts/prepare-embed-repair.ts 2026-03-01 2026-03-02
```

This example produces a read-only check for March 1 UTC. The first date is inclusive and the second is exclusive. Choose one to seven completed UTC days outside the live rollup window. Start with one affected day. Use an existing private directory for any output you retain.

## Verify the target and data

After launch, verify the fixed cron has run successfully. Follow the [database recovery guide](DATABASE.md) to verify the target, capture an approved checkpoint and rehearse on an isolated recovery copy. Keep production records out of development and staging. Compare source coverage with the incident record or an independent backup. Surviving events can still be incomplete.

Run the generated check through the approved read-only database interface. It returns counts of dimension groups, not individual visitors or events.

| Result | Action |
| --- | --- |
| `blocked = 1` | Stop. Check for days without raw events, malformed dates, unmatched groups, unknown counts, or stored counters above the source. Investigate before narrowing the range. |
| `blocked = 0`, `candidate_groups = 0` | Existing counters match. Skip this range. |
| `blocked = 0`, `candidate_groups > 0` | Record both `source_groups` and `candidate_groups`. Verify the expected change on the recovery copy. |

## Prepare and verify the repair

Only after reviewing the check, generate the write statement for the same dates. This command still only prints SQL.

```sh
bun --no-env-file scripts/prepare-embed-repair.ts 2026-03-01 2026-03-02 --repair
```

The statement rechecks the entire range at execution. It inserts missing groups and raises deficient counters in `embed_daily_metrics`. It never deletes groups, lowers counters, or rewrites matching rows. It leaves raw events, installations and contact records untouched. A blocked range changes zero rows.

1. Rehearse on the approved isolated copy. Verify the changed row count against the check, compare all seven counters with their source totals, and verify adjacent days are unchanged.
2. Obtain approval for the exact target, dates, statement and checkpoint. Reconfirm the active binding and rerun the check. Stop if the results differ. Execute the reviewed statement once through the approved database interface.
3. Repeat the check. Require `blocked = 0`, unchanged `source_groups` and `candidate_groups = 0`. Verify the report and retain the evidence privately. If any check fails, stop and follow the recovery guide before proceeding to another range.
