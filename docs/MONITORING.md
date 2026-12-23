# Monitoring

## Check the active version

Confirm which Worker version serves the hostname. GitHub Actions checks a local package. A successful build alone cannot establish which version receives traffic.

The health endpoint reports the Cloudflare version ID from `CF_VERSION_METADATA`. Compare it with the ID from `bunx wrangler deployments status`. For a single-version release, use `EXPECTED_WORKER_VERSION=<version-id> bun run test:health:prod` to fail on a mismatch. A local Worker uses its own temporary ID. Cloudflare Access protects branch previews, so a sign-in redirect from an unauthenticated probe cannot confirm preview health.

| Target | Probe |
| --- | --- |
| Next.js development server on port 3000 | `bun run test:health` |
| [Local Worker](../DEVELOPMENT.md#validate-a-production-build) | `bun run test:health http://127.0.0.1:8793/api/healthz` |
| Public site | `bun run test:health:prod` |

[The health route](../src/app/api/healthz/route.ts) runs `SELECT 1` on D1. A healthy response has HTTP 200 and `checks.database.status` set to `ok`. HTTP 503 indicates an unhealthy service. GET returns diagnostics, HEAD returns the status, and OPTIONS checks CORS. This probe cannot verify the schema, login, scheduled work or mail delivery.

## Investigate a regression

The `uptime` field counts milliseconds since the first health probe in the responding Worker isolate. It resets on a cold start and can vary between requests. Measure site availability with external probes over time.

- Check request errors, CPU time and D1 activity around the affected deployment. [Wrangler](../wrangler.jsonc) configures sampled logs and traces. Use `bunx wrangler tail` with authorized access for a short live observation. Keep raw logs private.
- For contact submissions, check the dashboard and Resend independently. The [contact handler](../src/app/api/contact/route.ts) can acknowledge a submission when only one destination succeeds. Use `bun run test:contact` for simulated failures.
- For stale embed reports, check the 15-minute trigger, D1 writes and `embed_rollup_completed` logs. [The scheduled job](../worker/index.mjs) rebuilds the preceding 96 hours by default. A missing sampled log entry alone does not establish a missed run.
- For a rendering regression, compare the affected route with the [local Lighthouse reports](./PERFORMANCE.md). Check mobile and desktop separately.

[Deployment and rollback](./DEPLOYMENT.md) · [Troubleshooting](./troubleshooting-guide.md)
