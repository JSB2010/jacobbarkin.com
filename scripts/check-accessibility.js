#!/usr/bin/env bun

// Run the same axe CLI as check-a11y, on every public page in this build.
const origin = new URL(process.argv[2] || 'http://localhost:3000').origin;
const tags = 'wcag2a,wcag2aa,wcag21a,wcag21aa,wcag22aa,best-practice';

async function checkPages() {
  const sitemap = await fetch(origin + '/sitemap.xml', { signal: AbortSignal.timeout(30000) });
  if (!sitemap.ok) throw new Error(`Sitemap returned HTTP ${sitemap.status}`);

  // Next emits absolute production URLs. Keep requests on the selected preview.
  const xml = await sitemap.text();
  const pages = new Set();
  for (const [, location] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    pages.add(origin + new URL(location).pathname);
  }
  if (!pages.has(origin + '/')) throw new Error('No homepage in the sitemap.');

  // A 404 page can pass axe, so check HTTP status independently.
  for (const url of pages) {
    const response = await fetch(url, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(30000) });
    if (response.status !== 200) throw new Error(`${url} returned HTTP ${response.status}`);
  }
  console.log(`Checking ${pages.size} sitemap pages at ${origin}`);
  const args = ['bunx', '@axe-core/cli', ...pages, '--tags', tags, '--exit'];
  if (process.env.CHROME_PATH) args.push('--chrome-path', process.env.CHROME_PATH);
  if (process.env.CHROMEDRIVER_PATH) args.push('--chromedriver-path', process.env.CHROMEDRIVER_PATH);
  const scan = Bun.spawn(args, {
    stdout: 'inherit',
    stderr: 'inherit',
  });
  process.exitCode = await scan.exited;
}

checkPages().catch(error => {
  console.error('Accessibility check failed.', error.message);
  process.exitCode = 1;
});
