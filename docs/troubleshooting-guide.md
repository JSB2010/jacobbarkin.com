# Troubleshooting

## The development server fails

Check `node --version` against [`.nvmrc`](../.nvmrc) and `bun --version` against [`package.json`](../package.json). Run `bun install --frozen-lockfile`. Use `bun run dev:no-pull` for a local start or `bun run dev:no-pull:no-turbo` to compare webpack. The shorter `bun run dev` also uses local data. Only `bun run d1:pull` refreshes the snapshot.

For sign-in failures, check that `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` belong to the same development instance. Restart the server after changing the local environment. Review [administrator access](./security-guide.md) before enabling any accounts.

## A database is empty or missing a table

Identify the [database in use](./architecture/DATABASE.md#choose-the-right-database). Next.js, local Wrangler migrations and isolated Worker tests use separate stores. Check the `DB` binding and the schema before changing data. A successful health check only confirms that a simple query succeeded. Follow [the schema workflow](./architecture/DATABASE.md#change-a-schema) for an upgrade.

## A generated file changed in CI

Run `bun run test:embed` and `bun run generate:embed-instructions`. Review the generated diff alongside [the source and installation instructions](./features/EMBED.md). For missing portfolio images, check filename case and the source mapping in `scripts/optimize-images.js`, then run `bun run optimize-images` and `bun run test:images`.

## Local pages work but the packaged Worker fails

Run `bun run build:worker` from the repository root, then `bun run test:worker --serve`. Check the first failing build or request and confirm the asset exists under `.open-next/assets/`. Check that Worker code can run without development-only Node APIs and private local environment files. If port 8793 is occupied, set `PORT` to a free port for both the server and Lighthouse.

For hosted failures, compare the failing version, bindings and hostname against [Deployment](./DEPLOYMENT.md) and [Monitoring](./MONITORING.md).
