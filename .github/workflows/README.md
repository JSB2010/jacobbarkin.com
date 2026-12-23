# GitHub checks

Pull requests targeting `main`, pushes to `main` and manual dispatches run both workflows. A new run cancels a superseded run on the same ref.

- [Worker verification](verify.yml) installs from `bun.lock`, checks lint and regressions, builds the Worker once, verifies generated embed files and runs a Wrangler dry run. The same package serves [smoke tests](../../scripts/test-worker.mjs) and [Lighthouse](../../scripts/test-lighthouse.mjs) against disposable local D1. Download Lighthouse JSON from the workflow run within seven days.
- [Security](security.yml) audits the locked dependency tree and runs CodeQL against the app, Worker and build scripts. It also runs weekly. Only the CodeQL job can write scan results.

Neither workflow needs Cloudflare credentials or sends email. Cloudflare Workers Builds reports its own GitHub check. See [deployment and rollback](../../docs/DEPLOYMENT.md) before merging.
