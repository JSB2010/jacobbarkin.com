# Deploying jacobbarkin.com

Cloudflare Workers Builds publishes the `jacobbarkin` Worker from GitHub. [GitHub Actions](../.github/workflows/README.md) runs separate checks with a local database. A green check on a branch is evidence about that branch. Check the version receiving traffic before declaring a release live.

## Build and validate

Use the Node version in [`.nvmrc`](../.nvmrc) and the Bun version in [`package.json`](../package.json). A clean checkout needs no production credentials.

```sh
bun install --frozen-lockfile
bun audit
bun run verify
bun run build:worker
bun run test:worker
bunx wrangler deploy --dry-run --outdir .wrangler-dry-run
```

OpenNext calls the app's `build` script once, generating the embed assets, instructions and Next.js output with Turbopack. The [build wrapper](../scripts/build-worker.mjs) isolates checkouts containing local environment files and rejects dotenv values in the generated Worker. Use the wrapper for all release builds. Never publish raw builds or database snapshots from a development machine.

The Worker entry point is [worker/index.mjs](../worker/index.mjs). It delegates HTTP requests to OpenNext and runs the scheduled D1 analytics rollup every 15 minutes. Keep the D1, Images, static assets and Worker self-reference bindings in [wrangler.jsonc](../wrangler.jsonc). The existing Edge middleware guards Clerk routes while OpenNext's Node middleware support is experimental.

## Workers Builds configuration

Check the GitHub connection and both branch rules in the Worker’s **Settings → Builds** before changing Cloudflare configuration. Use the repository root, `main` for production and version uploads for review branches. For a split build and publish configuration use the following commands.

| Step | Command |
| --- | --- |
| Build | `bun run build:cf` (runs `build:worker`) |
| Publish the built production Worker from main | `npx wrangler deploy` |
| Upload a built preview version without assigning traffic | `npx wrangler versions upload` |

The one-step alternatives `bun run deploy` and `bun run upload` each include a build. Only use those when there is no separate build step. Do not configure another publisher in GitHub Actions. Keep dependency installation and build caching enabled. If overriding the build image's Node or Bun versions, keep overrides in sync with this repository.

### Configuration and secrets

- Keep only public configuration in Wrangler variables. Provide `CLERK_SECRET_KEY` as a Worker secret. An optional read-only `GITHUB_TOKEN` raises the public repository rate limit. `GEMINI_API_KEY` enables the optional admin AI editor. Confirm Worker secret names with `bunx wrangler secret list`.
- Production reads a domain-restricted, send-only Resend key through the [Secrets Store](https://developers.cloudflare.com/secrets-store/integrations/workers/) binding `CONTACT_MAIL_KEY` when `CONTACT_MAIL_SOURCE=secrets-store`. Check the binding on the uploaded version. Leave legacy credentials intact for rollback. Staging and local development use their own `RESEND_API_KEY` without this flag.
- Check [Clerk enrollment restrictions](./security-guide.md) before inviting anyone. Production grants admin access to every signed-in Clerk user. Staging also checks the configured user ID.
- Workers Builds version URLs share production bindings. [The preview guard](../worker/preview.mjs) blocks write methods and sends contact and sign-in flows to staging without passing query strings. Use the dedicated staging URL for any interactive test.
- Review schema changes separately using the [D1 guide](./architecture/DATABASE.md). Builds and uploads never run remote migrations.

## Isolated staging

[OpenNext staging](https://jacobbarkin-staging.jacobbarkin.workers.dev) runs a separate Worker with its own D1 database, self-reference and scheduled rollup. [Its config](../wrangler.staging.json) has no custom routes or version previews. Initialize a new staging database from `src/lib/db/schema.sql`, never from a production snapshot. Always specify `--config wrangler.staging.json` for staging operations.

1. Keep the entire workers.dev hostname behind owner-only Cloudflare Access. Provision the development Clerk instance's `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY` and `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, its owner's `STAGING_ADMIN_ID` and a dedicated send-only `RESEND_API_KEY` as secrets on this Worker.
2. From the reviewed branch, run `bun run deploy:staging`. This manual command verifies the app, builds and tests the Worker, and checks for the Access redirect before and after deployment. Branch pushes alone do not update this environment.
3. Use an Access email code for the approved address. Check the version and database at `/api/healthz` and the live repository list at `/projects`. Sign in with the development Clerk account at `/admin/dashboard`. Confirm the staging banner and hostname, then sign out and verify a fresh login is required.
4. Send one labeled test from `/contact` with an owner-controlled reply address. The notification goes to the owner's real mailbox. Match its ID in staging D1 with the `contact_submission` event. Verify Resend delivery and mailbox placement independently. The form succeeds if either D1 saves the record or Resend accepts the notification. A successful response alone cannot confirm delivery.

## Release and rollback

1. Review the diff, GitHub checks and Cloudflare build for the same commit. Check the preview homepage, a project page, a writing page, an asset and `/api/healthz`. Review the [performance checks](./PERFORMANCE.md).
2. Record the current version and percentage using `bunx wrangler deployments status`. Merge an approved release into `main` only when ready for Cloudflare to publish it.
3. Match the GitHub commit to the production build and check the active Worker version and traffic. Run `bun run test:health:prod` and repeat the read-only page checks on the custom domain. Follow [monitoring](./MONITORING.md) for runtime errors and scheduled work.
4. If a release regresses, restore the previous compatible version from the Worker’s Deployments view or use `bunx wrangler rollback <version-id>`. Recheck traffic and health, then correct or revert the source change before the next release. Rolling back code does not restore D1 data.

[Workers Builds settings](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) · [OpenNext on Cloudflare](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/) · [OpenNext CLI](https://opennext.js.org/cloudflare/cli)
