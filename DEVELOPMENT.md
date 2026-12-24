# Local development

Use the Node.js release pinned in [`.nvmrc`](./.nvmrc) and Bun 1.5.0 as declared in [`package.json`](./package.json). Use Bun for dependency changes and commit `bun.lock` with the manifest. The repository includes Wrangler as a development dependency.

## First run

```sh
git clone https://github.com/JSB2010/jacobbarkin.com.git
cd jacobbarkin.com
nvm install
bun install --frozen-lockfile
bun run dev:no-pull
```

If you manage Node.js without nvm, select the version in `.nvmrc` yourself. Open [localhost:3000](http://localhost:3000). The public pages work without a production database export. For webpack troubleshooting, use `bun run dev:no-pull:no-turbo`.

### Local data and credentials

- **Routine development.** The Next.js dev server uses Node’s SQLite support. On first database access, it initializes `.wrangler/local-d1.sqlite` with `src/lib/db/schema.sql`. Set `LOCAL_D1_PATH` to use a separate file.
- **Sensitive data.** Development starts locally with either `bun run dev` or `bun run dev:no-pull`. Only `bun run d1:pull` exports remote records and replaces the local SQLite file. Use it only when authorized to work with those records. Stop the dev server before refreshing the snapshot, then restart it. Keep the export, database and `.wrangler` state private.
- **Sign-in and email.** Configure development credentials in an untracked `.env.local` as needed. Keep `CLERK_SECRET_KEY` and `RESEND_API_KEY` server-side. Browser code can read `NEXT_PUBLIC_*` values. A configured local server can send real mail. Use `bun run test:contact` for simulated submissions.
- **Schema work.** Keep `src/lib/db/schema.sql` and `migrations/` in sync. Exercise `bun run d1:migrate:local` against Wrangler’s local D1 state. It is separate from the Next.js SQLite file and from the temporary database used by the Worker tests. See [Deployment](./docs/DEPLOYMENT.md) for remote changes.

## Validate a production build

```sh
bun run verify
bun run build:worker
bun run test:worker
```

1. **Verify** runs ESLint with zero warnings allowed, generates route types, runs TypeScript and checks admin wiring, repository filtering, contact handling, images and the embed script.
2. **Build** packages the application once with OpenNext. It produces `.open-next/`. The build wrapper isolates development environment files so local secrets stay out of the Worker.
3. **Test** starts Wrangler locally on a temporary port, initializes a fresh D1 database and checks the sitemap pages, static assets, API behavior, scheduled handler, 404 response and anonymous admin redirect. It discards its temporary state on exit. Rebuild before testing any subsequent source changes.

Use `bun run build` for a standalone Next.js build. Use the Worker build for release checks. To inspect the verified Worker in a browser, keep the test server running.

```sh
bun run test:worker --serve
```

Open [127.0.0.1:8793](http://127.0.0.1:8793). Set `PORT` to choose another port. In a separate terminal, run the following against the same origin.

```sh
bun run check-a11y-all http://127.0.0.1:8793
bun run test:health http://127.0.0.1:8793/api/healthz
bun run test:lighthouse
```

The accessibility check visits each sitemap page. If the Chrome and ChromeDriver major versions differ, point `CHROME_PATH` and `CHROMEDRIVER_PATH` to matching executables. Check keyboard navigation, dialogs, mobile menus, zoom and screen reader feedback manually as well.

## Common edits

| Task | Action |
| --- | --- |
| Replace photographs or screenshots | Update the relevant originals and image list. Run `bun run optimize-images` and `bun run test:images`. Check the crop, text contrast and any full-size viewer. |
| Change the public embed | Edit `src/embed/credit.js` and run `bun run test:embed` to rebuild and test both distributed scripts. |
| Change embed instructions | Edit `public/embed/INSTRUCTIONS.md` and run `bun run generate:embed-instructions`. |
| Change Workers bindings | Update `wrangler.jsonc`, run `bun run cf-typegen` and check the packaged Worker locally. |
| Update dependencies | Review the manifest and lockfile together. Run `bun audit`, the verification suite and the Worker build and tests. |

See the [content guide](./README.md#where-to-edit) and [architecture](./docs/ARCHITECTURE.md) for source locations.
