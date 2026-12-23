# Performance and accessibility checks

Cloudflare serves files directly using [static asset headers](../public/_headers). Cache fingerprinted Next.js chunks for a year. Refresh the two mutable credit script URLs after five minutes. The Worker test checks these policies on HTTP responses.

Use the packaged Worker so the test exercises the same assets and request handling used for deployment.

```sh
bun run build:worker
bun run test:worker --serve
```

In a second terminal, run `bun run test:lighthouse`. The [Lighthouse script](../scripts/test-lighthouse.mjs) checks Home, Projects, Writing and Contact on mobile and desktop. It writes JSON reports to `.lighthouseci/` and fails when a score falls below its threshold. Use the same `PORT` in both terminals if you changed the default.

For other routes, use Chrome DevTools against [the local Worker](http://127.0.0.1:8793/). Compare mobile and desktop profiles under the same conditions. For a meaningful before-and-after comparison, use the median of several runs and record the commit, route, browser version and device profile.

## What to inspect

- **Home.** Check the network waterfall for the first visible photograph. Compare bytes transferred and Largest Contentful Paint. Check the gradient name against the actual sky at wide desktop sizes and with text enlarged.
- **Projects.** Verify that carousel cards load display images and the viewer can access the full screenshot. Test swipe, keyboard navigation, zoom and closing the dialog. Slow the GitHub request and check that saved results stay readable.
- **Writing.** Confirm the text is readable while print images load. Block one scan and check both retry and the link back to text. Check the PDF download separately.
- **Contact.** Use `bun run test:contact` for submission outcomes. Verify error messages, keyboard focus and the direct email link in the browser.

Run `bun run check-a11y-all http://127.0.0.1:8793` from another terminal. Also check at 320 CSS pixels, in landscape and on wide screens. Try both themes, 200% text, reduced motion and keyboard-only input. Verify the reading order and announcements with assistive technology.

Record lab measurements separately from production visitor data. The [W3C accessibility evaluation guide](https://www.w3.org/WAI/test-evaluate/) and [Core Web Vitals reference](https://web.dev/articles/vitals) describe what the measurements cover.

[Publishing images](./CONTENT_MANAGEMENT.md#prepare-images) · [Monitoring](./MONITORING.md)
