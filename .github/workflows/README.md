# GitHub checks

Pull requests targeting `main`, pushes to `main` and manual dispatches run the following checks. A new run cancels a superseded run on the same ref.

- [Worker verification](verify.yml) installs from `bun.lock`, checks lint and regressions, builds the Worker once, verifies generated embed files and runs a Wrangler dry run. The same package serves [smoke tests](../../scripts/test-worker.mjs) and [Lighthouse](../../scripts/test-lighthouse.mjs) against disposable local D1. Download Lighthouse JSON from the workflow run within seven days.
- [Security](security.yml) audits the locked dependency tree and runs CodeQL against the app, Worker and build scripts. It also runs weekly. Only the CodeQL job can write scan results.

Neither verification workflow needs Cloudflare credentials or sends email. Cloudflare Workers Builds reports its own GitHub check.

[Protected staging](staging.yml) runs separately on pushes to `redesign/personal-site`. A fixed GitHub environment and branch check prevent deployment from pull request refs or main. It runs the lockfile audit, app checks, recovery rehearsal, build, Worker tests and a staging dry run. This workflow passes the Cloudflare credential only to the publish step. It checks Access before and after publishing and confirms the staging deployment carries the expected commit and a single version at 100% traffic. Authenticated checks remain separate. See [deployment and rollback](../../docs/DEPLOYMENT.md) before merging.
