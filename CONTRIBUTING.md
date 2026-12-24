# Contributing to jacobbarkin.com

Use a feature branch for each change. Follow the [development guide](./DEVELOPMENT.md) for tool versions, local setup and test data. The [architecture guide](./docs/ARCHITECTURE.md) explains how the site and Worker fit together.

## Before opening a pull request

- Keep personal writing and photo credits accurate. Use synthetic data for screenshots and tests. Check new assets for identifying metadata.
- Keep secrets, live submissions, local databases, build directories and editor settings out of commits.
- Change the source for generated assets and include the corresponding tracked outputs. Commit `bun.lock` alongside dependency changes.
- For interface changes, check narrow and wide layouts, both themes, large text, reduced motion and keyboard access. Include loading and error states when relevant.

Run the same sequence locally that validates the packaged site.

```sh
bun install --frozen-lockfile
bun run verify
bun run build:worker
bun run test:worker
```

Open a pull request against `main`. Describe the visitor impact, list checks performed and call out any untested paths or deployment steps. Include screenshots for visual changes. Review GitHub Actions results and the Cloudflare preview before merging. See [Deployment](./docs/DEPLOYMENT.md) for release and rollback procedures.
