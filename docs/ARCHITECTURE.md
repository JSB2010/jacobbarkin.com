# How the site works

Next.js 16 App Router serves Jacob’s site and admin tools. Public writing and project content live in the repository. Cloudflare D1 stores contact submissions, embed configuration and reporting data. Updating an article requires a build. Updating a submission uses a protected API route.

## Build and request handling

```mermaid
flowchart LR
  Source["Next.js source"] --> Verify["GitHub Actions checks"]
  Source --> Build["Cloudflare Workers Builds"]
  Build --> Package["OpenNext package"]
  Package --> Assets["Static assets"]
  Package --> Worker["Worker entry"]
  Worker --> App["Next.js pages and API routes"]
  Worker --> Job["Scheduled rollup"]
  Job --> DB["Cloudflare D1"]
  App --> DB
  App --> Mail["Resend"]
  App --> Auth["Clerk"]
```

- [The build wrapper](../scripts/build-worker.mjs) invokes OpenNext. The Next.js build generates the embed assets and their instructions. The adapter produces `.open-next/worker.js` and `.open-next/assets/`.
- [Wrangler configuration](../wrangler.jsonc) connects the assets, D1, images and Worker self-reference bindings. [The Worker entry](../worker/index.mjs) delegates HTTP requests to the packaged application and handles the scheduled job.
- A request that sends `Accept: text/markdown` gets the page’s `<main>` as Markdown from [the Worker](../worker/markdown.mjs). Browsers still get HTML. `next dev` skips the Worker, so use `bun run preview` to try it. [robots.txt](../src/app/robots.ts) states what AI services may do with the content.
- GitHub Actions validates changes. Cloudflare Workers Builds connects the repository to hosting. See [Deployment](./DEPLOYMENT.md) for branch behavior and release checks.

## Public pages

The [root layout](../src/app/layout.tsx) loads the local Inter font, navigation, theme provider, skip link and shared metadata. The styling combines Tailwind CSS 4, shared CSS variables and page-specific CSS modules. Interactive components handle the mobile menu, theme choice, print reader, project carousel, screenshot dialogs and contact form.

The [writing collection](../src/app/writing/collection.ts) supplies issue dates and paper metadata. The dynamic writing route generates a static page for each listed slug. The transit research page remains at `/public-transportation`.

[My Work](../src/app/my-work/catalog.ts) combines [featured and school, community and personal work](../src/app/my-work/projects.ts) with [the archive](../src/app/my-work/archive/archive.ts). The [categories](../src/app/my-work/collections.ts) determine section order and train stops. Each story has its own layout. [WorkArticle](../src/app/my-work/work-article.tsx) supplies the structured breadcrumb and up to two other stories in its category. The train then visits the next category, or About after Archive. The [page directory](../src/app/site-pages.ts) feeds the [HTML sitemap](../src/app/sitemap/page.tsx) and [XML sitemap](../src/app/sitemap.ts). Only the human-readable map includes section links.

Old URLs under `/projects` redirect permanently to `/my-work`, including the renamed Café Checkout and Emergency pages. Both archive index URLs redirect to `/my-work#archive`. The Personal section still accepts links to `#for-fun`.

The GitHub directory starts with [reviewed public repositories](../src/app/my-work/github-data.ts). [The public API](../src/app/api/github-repos/route.ts) checks repository identity, ownership and visibility before refreshing language and last-push dates. It caches successful results for an hour in the current Worker instance. A failed refresh returns the previous snapshot or the bundled list.

## Contact and admin

1. [The form](../src/components/contact/contact-form-cloudflare.tsx) posts to [`/api/contact`](../src/app/api/contact/route.ts). The handler validates fields with Zod before attempting storage or delivery.
2. The handler attempts a D1 insert and sends a Resend notification. Either success allows the form to acknowledge the submission. If both fail, the API returns HTTP 503 and the form preserves the draft.
3. The dashboard reads saved submissions. An email-only success has no corresponding row. A database-only success needs attention in the dashboard.

The sign-in and admin layouts load Clerk. `/embed` and `/signatures` share the admin layout. [Middleware](../src/middleware.ts) protects those pages, the dashboard and the management routes, with specific public paths and methods for the embed runtime. [Server-side authorization](../src/lib/admin/auth.ts) controls access to the admin area. See [Access and data handling](./security-guide.md).

## Embed and reporting

The distributable script loads independently of the React application. Public requests evaluate configured rules and submit events and heartbeats. D1 stores each event and current installation summaries. The scheduled Worker invokes [the rollup job](../src/lib/embed/rollups.ts) every 15 minutes. Its default lookback is 96 hours. Admin reports read from the resulting metrics and event tables.

[Embed integration](./features/EMBED.md) · [Database](./architecture/DATABASE.md) · [Monitoring](./MONITORING.md)
