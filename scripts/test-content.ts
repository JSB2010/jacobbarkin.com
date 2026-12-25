import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { classOf, schoolYears } from "../src/app/about/school-years";
import { changedDetails } from "../src/app/admin/submissions/[id]/client-page";
import { replyHref } from "../src/lib/api/submissions";
import { archive } from "../src/app/projects/archive/archive";
import { projects } from "../src/app/projects/projects";
import sitemap from "../src/app/sitemap";
import { groups } from "../src/app/site-pages";
import { socialImage } from "../src/lib/page-metadata";
import { articles, newsroomRoles, papers, research } from "../src/app/writing/collection";
import { getPrintLayout, previews } from "../src/app/writing/print/layouts";
import { airport, branches, home, mainLine, nextStop, sectionOf, stopFor, stops } from "../src/components/ride/stops";
import { documentSection } from "../src/components/site-vitals";

// A delayed metric belongs to the document load, even after navigation.
assert.equal(documentSection("/contact", "https://example.test/"), "home");
assert.equal(documentSection("/", "https://example.test/projects/kenzis?view=1#heading"), "projects");
assert.equal(documentSection("/writing", "https://example.test/admin/dashboard"), null);
assert.equal(documentSection("/about"), "about");
assert.equal(documentSection("/sign-in"), null);

// Opening the mail app must leave status and priority for an explicit save.
const message = Object.freeze({ email: "hello+inbox@example.test", subject: "Q&A #1", status: "new", priority: 2 } as const);
const href = replyHref(message);
assert.ok(href);
const draft = new URL(href);
assert.equal(draft.protocol, "mailto:");
assert.equal(decodeURIComponent(draft.pathname), message.email);
assert.deepEqual([...draft.searchParams], [["subject", "Re: Q&A #1"]]);
assert.equal(replyHref({ ...message, email: "one@example.test,two@example.test" }), undefined);
assert.equal(replyHref({ ...message, email: "one@example.test?cc=two@example.test" }), undefined);
assert.equal(replyHref({ ...message, subject: "Hello\r\nUnexpected header" }),
  "mailto:hello%2Binbox@example.test?subject=Re%3A%20Website%20inquiry");
assert.ok(replyHref({ ...message, subject: "Hello \uD800" })?.endsWith("%EF%BF%BD"));
assert.deepEqual(changedDetails(message, message), {});
assert.deepEqual(changedDetails(message, { ...message, status: "replied" }), { status: "replied" });
assert.deepEqual(changedDetails(message, { ...message, priority: 3 }), { priority: 3 });

function unique(values: string[], label: string) {
  assert.equal(new Set(values).size, values.length, `Duplicate ${label}`);
}

function checkSlug(slug: string) {
  assert.match(slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `Invalid slug: ${slug}`);
}

function checkWebp(path: string) {
  const file = readFileSync(path);
  assert.equal(file.toString("ascii", 8, 12), "WEBP", `Invalid WebP: ${path}`);
}

const paths = sitemap().map(({ url }) => new URL(url).pathname);
unique(paths, "sitemap path");
const listed = groups.flatMap(group => group.links), directory = listed.map(link => link.href);
unique(directory, "directory link");
assert.deepEqual(new Set(paths), new Set(listed.filter(link => !link.noindex).map(link => link.href)));
for (const file of readdirSync("src/app", { recursive: true, encoding: "utf8" })) {
  if (!/(^|\/)page\.tsx$/.test(file) || file.includes("[") || file.startsWith("admin/")) continue;
  const path = "/" + file.replace(/\/?page\.tsx$/, "");
  const link = listed.find(({ href }) => href === path);
  assert.ok(link, `Missing from the public directory: ${path}`);
  assert.equal(!!link.noindex, readFileSync(`src/app/${file}`, "utf8").includes("index: false"), `Its robots tag and noindex in site-pages.ts disagree: ${path}`);
}
for (const path of paths) {
  assert.ok(statSync(`public${socialImage(path)}`, { throwIfNoEntry: false })?.isFile(), `Run node scripts/social-images.mjs ${path}`);
}
function checkPage(path: string) {
  assert.ok(paths.includes(path), `Missing from sitemap: ${path}`);
}

// The site is one railway. Stops run in order, and every public page has one.
// A stop off its own track could never be reached.
for (const [index, stop] of stops.entries()) {
  const { x, path, place, branch } = stop;
  assert.ok(index === 0 || x > stops[index - 1].x, `Stop out of order: ${place}`);
  if (path) checkPage(path.split("#")[0]);
  for (const [name, [from, to]] of Object.entries(branches)) {
    assert.equal(x > from && x < to, name === branch, `${place} is on the wrong track`);
  }
  assert.ok(sectionOf(stop).text || !path, `${place} has no section`);
  assert.ok((stop.text ?? "").split(" ").length <= 25, `The homepage caption for ${place} is too long to read in passing`);
}
for (const path of paths) {
  assert.notEqual(stopFor(path)?.place, "End of the line", `Add ${path} to src/components/ride/stops.ts`);
}
assert.equal(stopFor("/missing")?.place, "End of the line");
for (const { slug } of articles) assert.equal(stopFor(`/writing/${slug}`)?.label, "The Advocate");
for (const { slug } of papers) assert.equal(stopFor(`/writing/${slug}`)?.label, "Research", `Add ${slug} to the papers in stops.ts`);
// The main line passes the branches by, a branch leads back to it, and the end leads home.
for (const [from, to] of [["/projects", "About"], ["/projects/safe-online-exam", "Project archive"], ["/projects/archive", "About"], ["/projects/kenzis", "Kent Denver Alerts"], ["/contact", "Home"]]) {
  assert.equal(nextStop(stopFor(from)!).label, to);
}
for (const path of ["/signatures", "/embed/debug", "/embed", "/credits", "/privacy", "/sitemap"]) {
  assert.equal(stopFor(path), airport);
  assert.ok(directory.includes(path));
}
assert.equal(nextStop(airport), home);
assert.deepEqual(mainLine.map(stop => stop.path), ["/", "/advocacy", "/writing", "/projects", "/about", "/contact"]);
for (const path of ["/admin/dashboard", "/sign-in", "/signatures/sample/html", "/embed/credit.js", "/writing/paper.pdf"]) {
  assert.equal(stopFor(path), null);
  assert.ok(!directory.includes(path));
}

assert.ok(schoolYears.length);
const grades = ["Freshman", "Sophomore", "Junior", "Senior"];
for (const [index, year] of schoolYears.entries()) {
  assert.equal(year.grade, grades[index], `Unexpected grade in ${year.startYear}`);
  assert.equal(year.startYear, classOf - grades.length + index, `Check ${year.grade} dates`);
  assert.ok(year.courses.length, `Missing ${year.grade} courses`);
  unique(year.courses.map(({ name }) => name), `${year.grade} course`);
  for (const { name, paper } of year.courses) {
    assert.ok(name.trim(), `Empty course in ${year.grade}`);
    if (paper) {
      assert.ok(paper.label.trim() && papers.some(({ slug }) => slug === paper.slug), `Check paper for ${name}`);
    }
  }
  const html = renderToStaticMarkup(year.story);
  assert.ok(html.includes("<p>"), `Missing ${year.grade} story`);
  for (const [, path] of html.matchAll(/href="(\/[^"#]+)/g)) checkPage(path);
}

unique([...articles, ...research].map(({ slug }) => slug), "writing slug");
unique(newsroomRoles.map(({ year }) => year), "newsroom year");
assert.ok(articles.length, "Writing needs a lead article");
assert.deepEqual(Object.keys(previews).sort(), articles.map(({ slug }) => slug).sort());
for (const [index, article] of articles.entries()) {
  const { slug, issueMonth, pages, title, summary, section, credit, paragraphs } = article;
  checkSlug(slug);
  checkPage(`/writing/${slug}`);
  assert.match(issueMonth, /^\d{4}-(0[1-9]|1[0-2])$/, `Check issue month for ${slug}`);
  if (index) assert.ok(articles[index - 1].issueMonth >= issueMonth, "Expected newest article first");
  assert.ok(paragraphs.length && [title, summary, section, credit, ...paragraphs].every(value => value.trim()),
    `Incomplete text or credit for ${slug}`);
  assert.match(pages, /^[1-9]\d*(?:–[1-9]\d*)?$/, `Check print page numbers for ${slug}`);
  const print = getPrintLayout(slug, pages);
  if (print.pages.length > 1) assert.ok(+print.pages[1].number > +print.pages[0].number, `Check range for ${slug}`);
  // Bun resolves imported images to file paths. Next supplies image metadata at build time.
  checkWebp(String(print.preview));
  for (const { src } of print.pages) checkWebp(`public${src}`);
}

for (const [index, item] of research.entries()) {
  checkSlug(item.slug);
  checkPage(item.href);
  assert.equal(new Date(item.isoDate).toISOString().slice(0, 10), item.isoDate, `Check date for ${item.slug}`);
  if (index) assert.ok(research[index - 1].isoDate >= item.isoDate, "Expected newest research first");
  assert.ok([item.title, item.course, item.summary, item.photo.alt].every(value => value.trim()), item.slug);
  checkWebp(`public${item.photo.src}`);
}
for (const { slug, pdfDetails } of papers) {
  const pdf = readFileSync(`public/writing/${slug}.pdf`);
  assert.equal(pdf.toString("ascii", 0, 5), "%PDF-", `Invalid PDF for ${slug}`);
  assert.ok(pdfDetails.endsWith(`, ${Math.round(pdf.length / 1000)} KB`), `Update PDF size for ${slug}`);
}

for (const { slug, website, title, description, alt } of projects) {
  checkSlug(slug);
  checkPage(`/projects/${slug}`);
  assert.ok(statSync(`src/app/projects/${slug}/page.tsx`).isFile());
  assert.equal(new URL(website).protocol, "https:", `Check live link for ${slug}`);
  assert.ok([title, description, alt].every(value => value.trim()), `Incomplete project for ${slug}`);
  checkWebp(`public/projects/cards/${slug}.webp`);
}

for (const { slug } of archive) {
  checkSlug(slug);
  checkPage(`/projects/archive/${slug}`);
  assert.ok(statSync(`src/app/projects/archive/${slug}/page.tsx`).isFile());
  assert.equal(stopFor(`/projects/archive/${slug}`)?.label, "Project archive");
}

console.log(`Verified ${schoolYears.length} school years, ${articles.length} articles, ${research.length} research entries, ${projects.length} projects and ${archive.length} archived projects.`);
