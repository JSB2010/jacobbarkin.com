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

## Rules and reporting

The admin generator parses suggested HTML before display. It keeps static text, document structure, supported CSS and safe links. Use absolute HTTPS URLs for images. The [generator tests](../../scripts/test-embed-html.test.js) cover the allowed output. Existing manually authored templates are separate.

Remote rules can display banners, redirect a visitor, change the credit variant, take over the page or replace inline content. `POST /api/embed-rules/evaluate` depends on the page, referrer, device, language, installation and site. Keep evaluations out of shared caches. To refresh during testing, append `?jb-credit-rules=refresh` or call `window.JBCredit.refreshRules({ clearCache: true })`. The fallback endpoint for custom content is `/api/embed-custom-content`.

The script sends batched JSON events under `text/plain` to `/api/embed-analytics` and reports heartbeats through `/api/embed-heartbeat`. Events include loads, impressions, clicks, heartbeats, replacement outcomes and errors. The `data-only` variant only sends heartbeats.

Review what the script sends before enabling it on a host page. Fields include page URL, title, referrer, campaign parameters, embed settings, installation and session identifiers, viewport, language, timing and rule outcomes. See [Database](../architecture/DATABASE.md) for storage and [Monitoring](../MONITORING.md) for scheduled reports.

## Change and test the component

1. Edit [the authored script](../../src/embed/credit.js) and update [the installation instructions](../../public/embed/INSTRUCTIONS.md) for any public changes.
2. Run `bun run test:embed` to regenerate and check both distributed scripts. Run `bun run generate:embed-instructions` to refresh `src/app/embed/instructions.ts`.
3. Check `/embed/smoke.html` and `/embed` on a [local server](../../DEVELOPMENT.md). Verify manual placement, automatic placement, data-only mode, fixed positioning and duplicate script loading.
4. Review the generated changes with the source. GitHub Actions checks that the tracked files match a fresh build.
