# Access and data handling

## Who can administer the site

The [authorization helper](../src/lib/admin/auth.ts) compares the verified Clerk session’s user ID with one configured administrator. Keep enrollment restricted and review existing accounts and invitations.

| Environment | `DEPLOYMENT_ENV` | Required administrator ID |
| --- | --- | --- |
| Production Worker | `production` (legacy deployments may omit it) | `ADMIN_USER_ID` from the production Clerk instance |
| Native Worker Previews | `staging` | `STAGING_ADMIN_ID` from the development Clerk instance |

For local sign-in, set `DEPLOYMENT_ENV=staging` in the ignored `.env.local` alongside development Clerk credentials and the corresponding `STAGING_ADMIN_ID`. Missing or empty IDs, unknown deployment modes and mismatched accounts deny access. Neither environment falls back to the other’s ID. Public pages require no administrator ID.

[Middleware](../src/middleware.ts) protects the dashboard, `/embed`, `/signatures` and the management APIs. Signing in leads back to the page you asked for. Cloudflare serves everything in `public` before middleware runs, so keep private files out of that folder. The public credit script needs access to rule evaluation, event and heartbeat ingestion, and individual content lookups. Keep public exceptions narrow. Test any new management API while signed out and with an authorized development account.

Run `bun run test:admin-auth` to check access with simulated sessions. After building, run `bun run test:worker` to exercise anonymous access. Follow the [branch Preview checks](./DEPLOYMENT.md#branch-previews) for a real development login.

## Branch access

Cloudflare Access protects Preview URLs on `workers.dev`. Clerk separately protects the admin area. Branch code can use Preview base secrets and shared staging D1, so publish only trusted branches. Check Access and the Preview bindings before entering synthetic test data. Ordinary version URLs can share production bindings.

Keep development Clerk credentials, `STAGING_ADMIN_ID` and the separate send-only Resend key in Preview configuration. Keep production secrets, database copies and deployment tokens out of Previews. GitHub Actions needs no Cloudflare credentials. Previews use public GitHub access and can show saved repositories without a token.

## Keep private data out of builds

- Use local test credentials in ignored files. Put deployed credentials in Worker secrets. Only use `NEXT_PUBLIC_*` for values safe to distribute to every visitor.
- Keep database exports, live submissions, email addresses, cookies, tokens and raw request logs out of screenshots, issue reports and test fixtures.
- Validate API input on the server. Use bound parameters for database values. Return only the fields needed by the caller.
- Confirm a preview’s actual bindings before submitting any data. Use the [isolated local Worker](../DEVELOPMENT.md#validate-a-production-build) for routine tests.

## If exposure is suspected

Restrict the affected access, revoke compromised sessions and rotate affected credentials. Record the deployment version, time window and affected routes privately. Follow [Deployment](./DEPLOYMENT.md) for rollback and verification. Review stored data and affected accounts separately because a code rollback leaves data changes in place.
