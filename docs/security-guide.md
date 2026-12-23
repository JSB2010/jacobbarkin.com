# Access and data handling

## Who can administer the site

The [authorization helper](../src/lib/admin/auth.ts) compares the verified Clerk session’s user ID with one configured administrator. Copy the exact user ID from the matching Clerk instance into the Worker’s server-side secrets. Keep enrollment restricted and review existing accounts and invitations.

| Environment | `DEPLOYMENT_ENV` | Required administrator ID |
| --- | --- | --- |
| Production | Unset or `production` | `ADMIN_USER_ID` from the production Clerk instance |
| Staging | `staging` | `STAGING_ADMIN_ID` from the development Clerk instance |

For local sign-in, set `DEPLOYMENT_ENV=staging` in the ignored `.env.local` alongside development Clerk credentials and the corresponding `STAGING_ADMIN_ID`. Missing or empty IDs, unknown deployment modes and mismatched accounts deny access. Neither environment falls back to the other’s ID. Public pages require no administrator ID.

[Middleware](../src/middleware.ts) protects the dashboard and management APIs. The public credit script needs access to rule evaluation, event and heartbeat ingestion, and individual content lookups. Keep public exceptions narrow. Test any new management API while signed out and with an authorized development account.

Run `bun run test:admin-auth` to check the account menu, deployment-specific access, dashboard layout and protected API methods with simulated sessions. After building, run `bun run test:worker` to exercise anonymous access. Verify a real sign-in separately on the [isolated staging Worker](./DEPLOYMENT.md#isolated-staging).

## Keep private data out of builds

- Use local test credentials in ignored files. Put deployed credentials in Worker secrets. Only use `NEXT_PUBLIC_*` for values safe to distribute to every visitor.
- Keep database exports, live submissions, email addresses, cookies, tokens and raw request logs out of screenshots, issue reports and test fixtures.
- Validate API input on the server. Use bound parameters for database values. Return only the fields needed by the caller.
- Confirm a preview’s actual bindings before submitting any data. Use the [isolated local Worker](../DEVELOPMENT.md#validate-a-production-build) for routine tests.

## If exposure is suspected

Restrict the affected access, revoke compromised sessions and rotate affected credentials. Record the deployment version, time window and affected routes privately. Follow [Deployment](./DEPLOYMENT.md) for rollback and verification. Review stored data and affected accounts separately because a code rollback leaves data changes in place.
