import { expect, test } from "bun:test";
import { readSiteText, sanitizeGeneratedHtml } from "../src/lib/embed/generated-html";

test("site context follows HTML structure and ignores non-content", () => {
  const page = readSiteText(`<!doctype html><title>Arts &amp; culture</title>
    <meta content="City guide" name="description">
    <style>h1 {color: red}</style><h1>Denver <em>music</em></h1>
    <h2>Shows</h2><h2>Shows</h2><svg><title>Icon</title></svg>
    <aside hidden>Hidden</aside><script>hidden</script><p>Tickets</p>`);
  expect(page).toEqual({
    title: "Arts & culture",
    description: "City guide",
    headings: ["Denver music", "Shows"],
    visibleText: "Denver music Shows Shows Tickets",
  });
});

test("full documents retain responsive CSS and normalize link attributes", () => {
  const output = sanitizeGeneratedHtml(`<!doctype html><html lang="en"><head>
    <meta name="viewport" content="width=device-width">
    <title>News</title><style>@media (min-width: 20rem) { a { color: rgb(0,0,0) } }</style>
    </head><body><main><a href="https://example.test/news" target="_top">Read</a></main></body></html>`, false);
  expect(output.startsWith('<!doctype html><html lang="en">')).toBe(true);
  expect(output).toContain("width=device-width, initial-scale=1");
  expect(output).toContain("@media (min-width: 20rem)");
  expect(output).toContain('href="https://example.test/news" target="_blank" rel="noopener noreferrer"');
  expect(sanitizeGeneratedHtml(output, false)).toBe(output);
});

test("inline fragments preserve readable text and static styling", () => {
  const fragment = '<article style="padding: 1rem" aria-label="Update"><a href="#details">Notes &amp; related</a></article>';
  expect(sanitizeGeneratedHtml(fragment, true)).toBe(fragment);
  expect(sanitizeGeneratedHtml('<img alt="Map" src="https://example.test/map.png">', true)).toContain('src="https://example.test/map.png"');
});

test("unsupported elements, directives, URL schemes and attributes are excluded", () => {
  const input = `<style>@import "theme.css";</style><script>hidden</script>
    <a target="_self" onclick="ignored" href="ftp://example.test/">Info</a>
    <form><input></form><iframe></iframe>`;
  expect(sanitizeGeneratedHtml(input, true)).toBe("<a>Info</a>");
  expect(sanitizeGeneratedHtml("<script>hidden</script>", false)).toBe("");
  expect(sanitizeGeneratedHtml("", true)).toBe("");
});
