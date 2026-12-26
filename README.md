# Jacob Barkin

[Jacob’s personal site](https://jacobbarkin.com) brings together his story, journalism, research, advocacy and software projects. It uses Next.js 16 App Router, React 19 and TypeScript. OpenNext packages the application for Cloudflare Workers.

## Run locally

Use the Node.js version in [`.nvmrc`](./.nvmrc) and Bun 1.5.0. With nvm installed, run the following from the repository root.

```sh
nvm install
bun install --frozen-lockfile
bun run dev:no-pull
```

Open [localhost:3000](http://localhost:3000). This starts the public site with local data. Both `bun run dev` and `bun run dev:no-pull` use local data. Only an explicit `bun run d1:pull` refreshes the database from remote D1. Use test credentials for integrations. A live Resend key can send real email even on localhost.

## Where to edit

| Area | Source |
| --- | --- |
| Home, About, Advocacy and Contact | Start with `src/app/page.tsx` or the matching directory under `src/app`. |
| The trip | Hagen and I travel between pages. Every page maps to a stop in `src/components/ride/stops.ts`. The menu sections are on the main line. My Work and Writing have branches that we skip on the way past. The header, homepage captions, scenery and next-stop links all read that table. The landmarks are drawn in `landmarks.ts` and placed in `scenery.ts`. `trip.ts` decides what we ride and moves us, `cast.ts` and `rides.ts` draw us and our rides, and `travelers.ts` puts them in the scene. `conductor.ts` handles clicks, drags and the homepage tour, and `stage.tsx` keeps it all mounted between pages. |
| Newspaper | Edit `src/app/writing/reporting.ts`. The latest `issueMonth` determines the featured story. Register the preview in `writing/print/layouts.ts` and place the full scans in `public/writing/advocate`. |
| Research | Update `src/app/writing/collection.ts`, `writing/papers/index.tsx` and the mapping in `writing/[slug]/page.tsx`. PDFs live in `public/writing`. The transit paper has its own route at `/public-transportation`. |
| My Work | Group case studies in `src/app/my-work/collections.ts`. Set titles, descriptions and optional public links in `src/app/my-work/projects.ts`. The five featured entries stay in the carousel. Each category shares a landmark, with links and navigation built from `src/app/my-work/catalog.ts`. Each case study has its own route, with screenshots in `public/my-work/<slug>`. See [how to add a project](docs/CONTENT_MANAGEMENT.md#add-a-project). |
| Archive | The archive appears at `/my-work#archive`. Entries in `src/app/my-work/archive/archive.ts` have their own routes under `/my-work/archive/<slug>`. |
| GitHub directory | Review the public repository list and offline descriptions in `src/app/my-work/github-data.ts`. |
| Photography | Update originals in `public/photos` and attribution in `src/app/credits/page.tsx`. Run `bun run optimize-images` after replacing photos or project screenshots. Review the generated files before committing. |
| Shared design | See `src/app/globals.css`, `src/components/navigation.module.css` and the CSS modules beside each page. |
| Search and sharing | Titles and descriptions come from each page’s `pageMetadata` call, or from `search` in the project, archive and writing lists. Structured data is in `src/components/json-ld.tsx`. The sitemap and `src/app/llms.txt/route.ts` include the collections automatically. With `bun run dev` open, run `node scripts/social-images.mjs <path>` to draw a page’s sharing card. |

Keep the published wording of newspaper articles and papers intact. Label editorial notes separately. Check image rights, remove private metadata and use fictional records in project screenshots. Files under `public` are accessible even when no page links to them.

## Check a change

```sh
bun run verify
bun run build:worker
bun run test:worker
```

These commands check the source, build the deployment package and test that package with an isolated local database. GitHub Actions validates changes. Cloudflare Workers Builds handles deployment.

[Documentation index](./docs/index.md) · [Development](./DEVELOPMENT.md) · [Architecture](./docs/ARCHITECTURE.md) · [Contributing](./CONTRIBUTING.md) · [Deployment](./docs/DEPLOYMENT.md)
