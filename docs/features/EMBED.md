# Installing the Jacob Barkin credit

Use `https://jacobbarkin.com/embed/credit.js` for new and existing sites. That URL receives updates without a snippet change. The build also emits `credit.v3.js` for compatibility.

## Place a credit

Include the script once and position the custom element where the credit should appear.

```html
<script src="https://jacobbarkin.com/embed/credit.js"></script>
<jb-credit data-variant="chip"></jb-credit>
```

For automatic placement, use a single script tag.

```html
<script src="https://jacobbarkin.com/embed/credit.js" data-auto></script>
```

The component uses Shadow DOM where available. The [installation reference](../../public/embed/INSTRUCTIONS.md) lists configuration options. With automatic placement, set options on the script. With manual placement, set them on `<jb-credit>`.

| Option | Effect |
| --- | --- |
| `data-position="fixed" data-bottom-offset="16px"` | Position the credit above the bottom edge. |
| `data-effects="none"` | Disable decorative hover effects. |
| `data-no-rules` | Skip remote rules while retaining analytics. |
| `data-no-track` | Disable analytics and heartbeat telemetry. |

For a page with no analytics or rule requests, put both flags on the script.

```html
<script src="https://jacobbarkin.com/embed/credit.js" data-no-track data-no-rules></script>
<jb-credit></jb-credit>
```

Script flags cover every credit. Element flags cover that individual credit. Another eligible credit can still trigger page-wide actions. The script checks rules once the first eligible credit connects, with a fallback at DOM readiness for script-only installations. Use script flags when adding credits dynamically after page load. Global Privacy Control also disables telemetry, including error and replacement reports.

## Rules and reporting

The admin generator parses suggested HTML before display. It keeps static text, document structure, supported CSS and safe links. Use absolute HTTPS URLs for images. The [generator tests](../../scripts/test-embed-html.test.js) cover the allowed output. Existing manually authored templates are separate.

Remote rules can display banners, redirect a visitor, change the credit variant, take over the page or replace inline content. `POST /api/embed-rules/evaluate` uses page, referring origin, device, language, installation and site information. Exact URL and query matching use the page query string, even with analytics disabled. The script removes credentials, fragments and refresh switches. Disable rules on pages with sensitive query parameters. The `/api/embed-custom-content` fallback sends only the page origin, path and hostname. Use the rules POST for query-specific matches.

Keep rule evaluations out of shared caches. The script skips session caching for page URLs with non-UTM query parameters. To refresh during testing, append `?jb-credit-rules=refresh` or call `window.JBCredit.refreshRules({ clearCache: true })`.

The script sends batched JSON events under `text/plain` to `/api/embed-analytics` and reports heartbeats through `/api/embed-heartbeat`. Events include loads, impressions, clicks, heartbeats, replacement outcomes and errors. The `data-only` variant only sends heartbeats.

Telemetry includes the page origin and path, referring origin, title, separate UTM fields, embed settings, installation and session identifiers, viewport, language, timing and rule outcomes. Keep private details out of paths, titles and campaign fields. See [Database](../architecture/DATABASE.md) for storage and [Monitoring](../MONITORING.md) for scheduled reports.

The analytics and heartbeat APIs also normalize URLs from older clients before writing new events or updating an installation. They accept HTTP and HTTPS pages and discard invalid referrers. This change leaves historical records in place. Run `bun test scripts/test-embed-ingestion.test.js` to check both write paths against in-memory SQLite.

## Change and test the component

1. Edit [the authored script](../../src/embed/credit.js) and update [the installation instructions](../../public/embed/INSTRUCTIONS.md) for any public changes. They appear on `/embed`, which only the administrator can open. The script itself stays public.
2. Run `bun run test:embed` to regenerate and check both distributed scripts. Its browser simulation intercepts fetch and beacon calls. Run `bun run generate:embed-instructions` to refresh `src/app/embed/instructions.ts`.
3. Run `bun run dev:no-pull` and open [the local smoke fixture](http://localhost:3000/embed/smoke.html) and [the preview](http://localhost:3000/embed), which asks you to sign in. Check manual, automatic, data-only and fixed placement, including duplicate script loading. Localhost suppresses telemetry. The fixture disables rules, so expect script and logo requests without embed API calls. Use the mocked tests for telemetry, failed requests and privacy flags.
4. Review the generated changes with the source. GitHub Actions checks that the tracked files match a fresh build.
