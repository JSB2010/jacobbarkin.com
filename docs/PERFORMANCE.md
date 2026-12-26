# Performance and accessibility checks

Cloudflare serves files directly using [static asset headers](../public/_headers). Cache fingerprinted Next.js chunks for a year. Refresh the two mutable credit script URLs after five minutes. The Worker test checks these policies on HTTP responses.

Use the packaged Worker so the test exercises the same assets and request handling used for deployment.

```sh
bun run build:worker
bun run test:worker --serve
```

In a second terminal, run `bun run test:lighthouse`. Use the same `PORT` in both terminals if you changed the default. The [Lighthouse script](../scripts/test-lighthouse.mjs) checks Home, My Work, Writing and Contact on mobile and desktop. It replaces its previous JSON reports in `.lighthouseci/`. Copy any baseline you want to keep before starting another run.

For a complete release audit, run `bun run test:lighthouse --all`. This includes the standard checks and both profiles for every route in the packaged XML sitemap. Requests stay on the local Worker. A redirect or HTTP error fails the check. Nested routes use double hyphens in report filenames, for example `my-work--cafe-checkout-mobile-1.json`.

## Lighthouse thresholds

| Profile | Performance minimum | Sampling |
| --- | ---: | --- |
| Mobile Home and My Work | 90 | Median of three runs every time |
| Other mobile pages and all desktop pages | 80 | One run. If it falls below 80, use the median of three runs. |

The script runs one test at a time and alternates pages between samples to spread out temporary CPU load. Every run must score at least 95 for accessibility, 90 for best practices and 90 for SEO. A browser content security policy violation fails the check on any run.

On Home the script also checks that the browser downloads the right size of each photo for the viewport. The hero is drawn on a canvas, so it expects the portrait and no other photos. A second transfer of the site icon fails the check, while a zero-byte cache hit is fine. Mobile My Work checks require a featured thumbnail on the index and flag pages that download both a preview and its original before the visitor opens the viewer.

The job log shows each sample and the median for each metric, including the browser CPU benchmark, transferred bytes, Cumulative Layout Shift (CLS), Largest Contentful Paint (LCP) and Total Blocking Time (TBT) in milliseconds. If a score drops, compare the benchmark and TBT across samples before attributing the change to page assets. Use the JSON reports to inspect individual long tasks and network requests. Match the operating system, browser and color scheme when comparing runs because Home draws a different scene in light and dark mode.

For other routes, use Chrome DevTools against [the local Worker](http://127.0.0.1:8793/). Compare mobile and desktop profiles under the same conditions. For a meaningful before-and-after comparison, use the median of several runs and record the commit, route, browser version and device profile.

## What to inspect

- **The trip.** The scene loads after the page is interactive and is shared by every page. Compare Total Blocking Time and Largest Contentful Paint, which should be text. Click between Home and the other sections and check that the new page appears at once while we’re still on the way, and that the title, scenery, caption and page all move together. Check that pausing mid-ride stops us where we are, that a page opened while paused shows us already at its stop, that drawing stops once it’s scrolled out of view, and that with reduced motion we’re already at the stop on every page. Ride to every stop in both themes and check that nothing but snow and stars passes behind the title. The homepage tour should leave Union Station within five seconds and reach Contact in about 32. Change your mind mid-ride, including between two branches, and check that nothing jumps and that the old ride leaves on its own. Go both ways between every pair of sections: Contact to About is a ski run, and anything further than the next section is a flight. Drag the landscape and check that it follows the pointer, stays on the same page and comes back on its own.
- **My Work.** Verify that carousel cards load display images and the viewer can access the full screenshot. Test swipe, keyboard navigation, zoom and closing the dialog. Slow the GitHub request and check that saved results stay readable.
- **Writing.** Confirm the text is readable while print images load. Block one scan and check both retry and the link back to text. Check the PDF download separately.
- **Contact.** Use `bun run test:contact` for submission outcomes. Verify error messages, keyboard focus and the direct email link in the browser.

Run `bun run check-a11y-all http://127.0.0.1:8793` from another terminal. Also check at 320 CSS pixels, in landscape and on wide screens. Try both themes, 200% text, reduced motion and keyboard-only input. Verify the reading order and announcements with assistive technology.

## Checking for retained pages

Use a fresh browser profile with the packaged Worker. Keep DevTools from retaining elements through console logs or selected nodes. Compare the same browser version and motion preference across builds.

1. Open My Work, follow Café Checkout, enlarge the register screenshot, zoom in and press Escape. Focus should return to that screenshot.
2. Follow Emergency in the related links, then use its breadcrumb to return to My Work. Use the site links throughout so the same document stays open.
3. Use the Memory panel to collect garbage and record the JavaScript heap, DOM nodes and event listeners after warming up. Repeat the trip and compare at the same spot. Check again after idle time. If retained nodes climb on every visit, look for detached page trees in a heap snapshot. Include an older Chromium build when changing responsive images. Automatic sizing on lazy picture sources retained previous pages in Chromium 136.
4. Scroll halfway down My Work and leave it alone. Neither the header scene nor the next stop should draw frames. At the footer the train should arrive and settle. Repeat with reduced motion enabled.

Record lab measurements separately from production visitor data. The [W3C accessibility evaluation guide](https://www.w3.org/WAI/test-evaluate/) and [Core Web Vitals reference](https://web.dev/articles/vitals) describe what the measurements cover.

[Publishing images](./CONTENT_MANAGEMENT.md#prepare-images) · [Monitoring](./MONITORING.md)
