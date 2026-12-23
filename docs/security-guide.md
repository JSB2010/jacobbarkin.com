# Access and data handling

## Who can sign in

**Every signed-in Clerk account has administrator access.** [The authorization helper](../src/lib/admin/auth.ts) checks for a user ID. Keep the Clerk instance restricted to trusted administrators, disable public enrollment and review existing accounts and invitations before granting access to live data. Adding visitor accounts would require a separate authorization check.

[Middleware](../src/middleware.ts) protects the dashboard and management APIs. The public credit script needs access to rule evaluation, event and heartbeat ingestion, and individual content lookups. Keep public exceptions narrow. Test any new management API while signed out and with an authorized development account.

Run `bun run test:admin-auth` to check the application wiring and `bun run test:worker` after building to exercise anonymous access. Verify enrollment settings and the signed-in flow separately in Clerk.

## Keep private data out of builds

- Use local test credentials in ignored files. Put deployed credentials in Worker secrets. Only use `NEXT_PUBLIC_*` for values safe to distribute to every visitor.
- Keep database exports, live submissions, email addresses, cookies, tokens and raw request logs out of screenshots, issue reports and test fixtures.
- Validate API input on the server. Use bound parameters for database values. Return only the fields needed by the caller.
- Confirm a preview’s actual bindings before submitting any data. Use the [isolated local Worker](../DEVELOPMENT.md#validate-a-production-build) for routine tests.

## If exposure is suspected

Restrict the affected access, revoke compromised sessions and rotate affected credentials. Record the deployment version, time window and affected routes privately. Follow [Deployment](./DEPLOYMENT.md) for rollback and verification. Review stored data and affected accounts separately because a code rollback leaves data changes in place.
