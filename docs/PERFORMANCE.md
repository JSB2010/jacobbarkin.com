# Performance and accessibility checks

Cloudflare serves files directly using [static asset headers](../public/_headers). Cache fingerprinted Next.js chunks for a year. Refresh the two mutable credit script URLs after five minutes. The Worker test checks these policies on HTTP responses.

Use the packaged Worker so the test exercises the same assets and request handling used for deployment.

```sh
bun run build:worker
bun run test:worker --serve
```

In a second terminal, run `bun run test:lighthouse`. Use the same `PORT` in both terminals if you changed the default. The [Lighthouse script](../scripts/test-lighthouse.mjs) checks Home, Projects, Writing and Contact on mobile and desktop. It replaces its previous JSON reports in `.lighthouseci/`. Copy any baseline you want to keep before starting another run.

## Lighthouse thresholds

| Profile | Performance minimum | Sampling |
| --- | ---: | --- |
| Mobile Home and Projects | 90 | Median of three runs every time |
| Mobile Writing and Contact, all desktop pages | 80 | One run. If it falls below 80, use the median of three runs. |

The script runs one test at a time and alternates pages between samples to spread out temporary CPU load. Every run must score at least 95 for accessibility, 90 for best practices and 90 for SEO. A browser content security policy violation fails the check on any run.

On Home the script also checks that the browser downloads the right size of each photo for the viewport. The hero is drawn on a canvas, so it expects the portrait and no other photos. A second transfer of the site icon fails the check, while a zero-byte cache hit is fine.

The job log shows each sample and the median for each metric, including the browser CPU benchmark, transferred bytes, Largest Contentful Paint (LCP) and Total Blocking Time (TBT) in milliseconds. If a score drops, compare the benchmark and TBT across samples before attributing the change to page assets. Use the JSON reports to inspect individual long tasks and network requests. Match the operating system, browser and color scheme when comparing runs because Home draws a different scene in light and dark mode.

For other routes, use Chrome DevTools against [the local Worker](http://127.0.0.1:8793/). Compare mobile and desktop profiles under the same conditions. For a meaningful before-and-after comparison, use the median of several runs and record the commit, route, browser version and device profile.

## What to inspect

- **The trip.** The scene loads after the page is interactive and is shared by every page. Compare Total Blocking Time and Largest Contentful Paint, which should be text. Click between Home and the other sections and check that the new page appears at once while we’re still on the way, and that the title, scenery, caption and page all move together. Check that pausing mid-ride stops us where we are, that a page opened while paused shows us already at its stop, that drawing stops once it’s scrolled out of view, and that with reduced motion we’re already at the stop on every page. Ride to every stop in both themes and check that nothing but snow and stars passes behind the title. The homepage tour should leave Union Station within five seconds and reach Contact in about 32. Change your mind mid-ride, including between two branches, and check that nothing jumps and that the old ride leaves on its own. Go both ways between every pair of sections: Contact to About is a ski run, and anything further than the next section is a flight. Drag the landscape and check that it follows the pointer, stays on the same page and comes back on its own.
- **Projects.** Verify that carousel cards load display images and the viewer can access the full screenshot. Test swipe, keyboard navigation, zoom and closing the dialog. Slow the GitHub request and check that saved results stay readable.
- **Writing.** Confirm the text is readable while print images load. Block one scan and check both retry and the link back to text. Check the PDF download separately.
- **Contact.** Use `bun run test:contact` for submission outcomes. Verify error messages, keyboard focus and the direct email link in the browser.

Run `bun run check-a11y-all http://127.0.0.1:8793` from another terminal. Also check at 320 CSS pixels, in landscape and on wide screens. Try both themes, 200% text, reduced motion and keyboard-only input. Verify the reading order and announcements with assistive technology.

Record lab measurements separately from production visitor data. The [W3C accessibility evaluation guide](https://www.w3.org/WAI/test-evaluate/) and [Core Web Vitals reference](https://web.dev/articles/vitals) describe what the measurements cover.

[Publishing images](./CONTENT_MANAGEMENT.md#prepare-images) · [Monitoring](./MONITORING.md)
