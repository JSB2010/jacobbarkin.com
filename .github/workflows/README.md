# GitHub checks

Pull requests targeting `main`, pushes to `main` and manual dispatches run the following checks. A new run cancels a superseded run on the same ref.

- [Worker verification](verify.yml) installs from `bun.lock`, checks lint and regressions, rehearses D1 recovery, builds the Worker once, verifies generated embed files and runs a Wrangler dry run. The same package serves [smoke tests](../../scripts/test-worker.mjs) and [Lighthouse](../../scripts/test-lighthouse.mjs) against disposable local D1. Download Lighthouse JSON from the workflow run within seven days.
- [Security](security.yml) audits the locked dependency tree and runs CodeQL against the app, Worker and build scripts. It also runs weekly. Only the CodeQL job can write scan results.

GitHub Actions runs checks without Cloudflare deployment credentials or live email.

Cloudflare Workers Builds reports its own GitHub check. It runs `bun run build:cf`, then `npx wrangler deploy` for `main` or `npx wrangler preview` for other branches. Review the [protected branch Preview](../../docs/DEPLOYMENT.md#branch-previews) for the same commit before merging. Check production traffic separately after release.
