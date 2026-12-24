# Monitoring

## Check the active version

Confirm which Worker version serves the hostname. GitHub Actions checks a local package. A successful build alone cannot establish which version receives traffic.

The health endpoint reports the Cloudflare version ID from `CF_VERSION_METADATA`. For production, compare it with `bunx wrangler deployments status`. For a single-version release, use `EXPECTED_WORKER_VERSION=<version-id> bun run test:health:prod` to fail on a mismatch. A local Worker uses its own temporary ID.

| Target | Probe |
| --- | --- |
| Next.js development server on port 3000 | `bun run test:health` |
| [Local Worker](../DEVELOPMENT.md#validate-a-production-build) | `bun run test:health http://127.0.0.1:8793/api/healthz` |
| [Native branch Preview](./DEPLOYMENT.md#branch-previews) | Run `node scripts/test-previews.mjs --check-access <preview-url>` to verify anonymous redirects. After Access sign-in, open `/api/healthz` and compare the version with the Preview deployment. |
| Public site | `bun run test:health:prod` |

[The health route](../src/app/api/healthz/route.ts) runs `SELECT 1` on D1. A healthy response has HTTP 200 and `checks.database.status` set to `ok`. HTTP 503 indicates an unhealthy service. GET returns diagnostics, HEAD returns the status, and OPTIONS checks CORS. This probe cannot verify the schema, login, scheduled work or mail delivery.

## Contact delivery

The admin dashboard counts all submissions in D1. Select **Only show admin emails that need attention** to find failures, delayed mail, bounces, suppressions, complaints, retries, expired leases and acceptances with no delivery confirmation after 24 hours. An accepted message has a Resend ID. Delivered means the recipient's mail server accepted it. Verify inbox placement separately.

Each new submission and its first send reservation are written in one D1 batch. The production schedule claims up to ten due notifications every 15 minutes. Retry delays are 15 minutes, one hour, four hours and twelve hours. Each attempt reuses the [Resend idempotency key](https://resend.com/docs/dashboard/emails/idempotency-keys) for that submission. After five attempts or 23 hours, review the record manually. Never resend solely because an acceptance lacks a delivery confirmation.

The [signed webhook](../src/app/api/webhooks/resend/route.ts) checks the original payload, timestamp and Svix signature before updating a matching notification. Production uses `RESEND_WEBHOOK_KEY` in Secrets Store. Local fixtures use `RESEND_WEBHOOK_SECRET`. Run `bun run test:contact` for signed fixtures, delayed callbacks, races, retries, pre-migration behavior and provider failures.

Previews share staging D1 and send test notifications to `delivered@resend.dev`. Match a unique test label in the Preview inbox with the Resend event. Expect no live webhook updates or scheduled retries there. After building, run `bun run test:worker` to exercise the scheduled handler against temporary local D1.

## Public page performance

The production-only `VITALS_RATE_LIMITER` has a separate budget of 60 samples per network address per minute at each Cloudflare location. Excess samples and reports received while the counter is unavailable return 204 without a log entry. This does not consume any contact form allowance.

Filter Workers Logs by the structured field `type = web_vital`. Group by `metric`, `viewport` and `page`, and compare the 75th percentile of `value` over a rolling 28 days. Aim for LCP at or under 2,500 ms, INP at or under 200 ms and CLS at or under 0.1. Reports are sampled with the Worker logs, so inspect sample counts before drawing conclusions. Low traffic can require a longer window or a lab comparison. The first-party reporter skips admin pages, version URLs, Do Not Track and Global Privacy Control. It submits fixed page groups and rounded numbers without visitor identifiers.

## Database maintenance

The production job replaces complete UTC dates within the reporting window. A failed replacement leaves prior totals intact. Earlier partial days outside the window need a [separate reconciliation](./architecture/EMBED-RECOVERY.md). Review any `contact_retry_error` and failed scheduled invocations alongside the inbox.

Review record ages monthly against the [published retention periods](../src/app/privacy/page.tsx). Start with aggregate counts on the verified database. Review exceptions with the owner before any removal, including open correspondence, pending mail and historical records needed for reconciliation.

```sql
SELECT
  (SELECT COUNT(*) FROM contact_submissions WHERE created_at < date('now', '-24 months')) AS older_contacts,
  (SELECT COUNT(*) FROM embed_events WHERE created_at < date('now', '-12 months')) AS older_embed_events;
```

## Investigate a regression

The `uptime` field counts milliseconds since the first health probe in the responding Worker isolate. It resets on a cold start and can vary between requests. Measure site availability with external probes over time.

- Check request errors, CPU time and D1 activity around the affected deployment. [Wrangler](../wrangler.jsonc) configures sampled logs and traces. Use `bunx wrangler tail` with authorized access for a short live observation. Keep raw logs private.
- For contact submissions, check the dashboard and Resend independently. The [contact handler](../src/app/api/contact/route.ts) can acknowledge a submission when only one destination succeeds. Use `bun run test:contact` for simulated failures.
- For stale embed reports, check the 15-minute trigger, D1 writes and `embed_rollup_completed` logs. [The scheduled job](../worker/index.mjs) rebuilds the preceding 96 hours by default. A missing sampled log entry alone does not establish a missed run.
- For a rendering regression, compare the affected route with the [local Lighthouse reports](./PERFORMANCE.md). Check mobile and desktop separately.

[Deployment and rollback](./DEPLOYMENT.md) · [Troubleshooting](./troubleshooting-guide.md)
