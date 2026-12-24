# Deploying jacobbarkin.com

Cloudflare Workers Builds publishes one Worker, `jacobbarkin`. Branches get native Worker Previews. Only `main` publishes to production. [GitHub Actions](../.github/workflows/README.md) runs independent checks with a local database and needs no deployment credentials.

## Build and validate

Use the Node version in [`.nvmrc`](../.nvmrc) and the Bun version in [`package.json`](../package.json). A clean checkout needs no production credentials.

```sh
bun install --frozen-lockfile
bun audit
bun run verify
bun run build:cf
bun run test:worker
bunx wrangler deploy --dry-run --outdir .wrangler-dry-run
```

The [build wrapper](../scripts/build-worker.mjs) isolates local environment files. OpenNext runs the Next.js build once, including the embed assets and instructions. The [Worker entry point](../worker/index.mjs) handles HTTP requests and production schedules. Builds and deploys never migrate hosted databases.

## Workers Builds configuration

Open **jacobbarkin → Settings → Builds** in Cloudflare. Connect the GitHub repository at its root, select `main` as production and enable non-production branch builds. Keep dependency installation and caching enabled.

| Step | Command |
| --- | --- |
| Build every branch | `bun run build:cf` |
| Deploy `main` | `npx wrangler deploy` |
| Publish other branches | `npx wrangler preview` |

The deploy commands reuse the build output. For local development, `bun run preview` starts a local Worker. To manually build and publish a trusted review branch, run `bun run preview:branch` from that branch. Avoid competing with a running Workers Build.

## Branch previews

The [preview block](../wrangler.jsonc) sets `DEPLOYMENT_ENV=staging` and uses separate rate counters. All Previews share the staging database in `previews.d1_databases`. Use synthetic records with unique test labels. Follow the [D1 targeting guide](./architecture/DATABASE.md) before any hosted operation. A bare `DB` argument selects production.

1. Restrict the Preview hosts on `workers.dev` to the owner through Cloudflare Access. Use the Preview base configuration for the development Clerk keys (`CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`), `STAGING_ADMIN_ID` and a separate domain-restricted, send-only `RESEND_API_KEY`. Keep production keys out of this shared configuration.
2. Copy the native Preview URL from the branch build. Run `node scripts/test-previews.mjs --check-access <preview-url>` with that HTTPS origin. It checks anonymous Access redirects. Sign in through Access and verify the version and D1 connectivity at `/api/healthz`. Check Home, a project, an article and a static asset. Previews omit the optional `GITHUB_TOKEN`. On `/projects`, the saved list remains available if public GitHub requests hit a rate limit.
3. Submit one labeled test at `/contact`. Preview mail goes to `delivered@resend.dev`. Sign in at `/admin` with the development Clerk account, check the staging banner, find the message and verify provider acceptance separately. Sign out and confirm a fresh login is required.
4. Previews have no cron trigger or `WORKER_SELF_REFERENCE`. Use `bun run test:worker` after building to exercise the scheduled handler with isolated local D1. See [monitoring](./MONITORING.md) for delivery and retry checks.

A production version URL can resemble a native Preview URL and shares production bindings. The [guard](../worker/preview.mjs) rejects writes, sign-in, admin and contact requests on those versions. Confirm the deployment type and bindings before interactive tests.

## Production configuration

- Keep [Clerk enrollment](./security-guide.md) invite-only. Store `CLERK_SECRET_KEY` and the exact production owner’s `ADMIN_USER_ID` as Worker secrets. Optional `GITHUB_TOKEN` and `GEMINI_API_KEY` support higher GitHub read limits and the admin AI editor.
- With `CONTACT_MAIL_SOURCE=secrets-store`, production uses a domain-restricted, send-only Resend key through `CONTACT_MAIL_KEY` and a separate `RESEND_WEBHOOK_KEY` in [Secrets Store](https://developers.cloudflare.com/secrets-store/integrations/workers/). Leave legacy credentials intact through the rollback window.
- Keep production D1, Images, static assets, `WORKER_SELF_REFERENCE` and the 15-minute cron in [Wrangler](../wrangler.jsonc). Production retries contact notifications and rolls up embed analytics.
- Keep both `jacobbarkin.com` and `www.jacobbarkin.com` as proxied custom domains of `jacobbarkin`. Cloudflare manages their DNS. Removing the `www` attachment would expose the zone’s unrelated wildcard record.
- In **Rules → Single Redirects**, the rule **Redirect www to jacobbarkin.com** matches only `http.host eq "www.jacobbarkin.com"`. It returns 308 to `concat("https://jacobbarkin.com", http.request.uri.path)` with **Preserve query string** enabled, before the Worker runs. The [Worker](../worker/https.mjs) redirects HTTP requests on the apex to HTTPS. Test HTTP and HTTPS on `www` with a path and query parameter after any domain change.

## First release with delivery tracking

1. Follow the [database guide](./architecture/DATABASE.md) to verify the production target, capture a recovery checkpoint and apply only [the notification migration](../migrations/2026-12-23-contact-notifications.sql) during the approved release. With the verified checkpoint and release approval, run `bun run d1:migrate production`. Confirm the new table is empty. This step is separate from build and deployment. Older submissions stay untracked. If the table is missing, the inbox and initial notification still work, but retries and delivery tracking require the migration.
2. Verify the release version has `ADMIN_USER_ID`, `CLERK_SECRET_KEY`, both Clerk publishable key bindings, `CONTACT_RATE_LIMITER`, `CONTACT_MAIL_KEY` and `RESEND_WEBHOOK_KEY`. The last two are separate Workers-scoped Secrets Store bindings. Keep the previous version available.
3. After the approved production deploy, confirm `/api/healthz` returns the new version and an unsigned POST to `/api/webhooks/resend` returns 401. Enable the prepared Resend endpoint for `https://jacobbarkin.com/api/webhooks/resend` only after that route and the new table exist. Its seven email events cover sent, delivered, delivery_delayed, failed, bounced, complained and suppressed. Never print its signing secret. Disable this endpoint before rolling back to a version without the handler.
4. Sign in as the production owner. Send one labeled contact test. Confirm the D1 row, provider acceptance, signed delivery update, inbox placement and sign-out. See [monitoring](./MONITORING.md) for what each signal means.

## Release and rollback

1. Review the diff, GitHub checks and Cloudflare build for the same commit. Check the preview homepage, a project page, a writing page, an asset and `/api/healthz`. Review the [performance checks](./PERFORMANCE.md).
2. Record the current version and percentage using `bunx wrangler deployments status`. Merge an approved release into `main` only when ready for Cloudflare to publish it.
3. Match the GitHub commit to the production build and check the active Worker version and traffic. Run `EXPECTED_WORKER_VERSION=<deployed-uuid> bun run test:health:prod` with that version and repeat the read-only page checks on the custom domain. Follow [monitoring](./MONITORING.md) for runtime errors and scheduled work.
4. If a release regresses, restore the previous compatible version from the Worker’s Deployments view or use `bunx wrangler rollback <version-id>`. Recheck traffic and health, then correct or revert the source change before the next release. Rolling back code does not restore D1 data.

[Workers Builds settings](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) · [OpenNext on Cloudflare](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/) · [OpenNext CLI](https://opennext.js.org/cloudflare/cli)
