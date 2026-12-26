# Publishing content

Keep the homepage about Jacob. Include project detail on the individual case study pages. The [source map](../README.md#where-to-edit) covers each section.

Edit the files below on a review branch. These pages are built from the repository. They need no database export or live credentials. Keep published slugs stable because other pages link to them.

Use [ExternalLink](../src/components/external-link.tsx) for links to other websites, including off-site PDFs and slides. It opens a new tab and announces that behavior to screen readers. Use Next.js `Link` for site pages and regular anchors for section jumps, local files, email and phone links.

## Update the school timeline

1. Edit [school-years.tsx](../src/app/about/school-years.tsx). Add entries in school order. Each entry has a numeric `startYear`, a `grade` such as `"Junior"`, a `story` containing paragraphs, and a `courses` list. The page calculates the end of the academic year and supplies the class disclosure. The graduation label uses `classOf`.
2. Add a course as `{ name: "Spanish V Honors" }`. To link a paper, use the matching slug from [the writing collection](../src/app/writing/collection.ts) and a short label. The page supplies the words “including my” before the link.

   ```tsx
   {
     name: "Global History of the Modern World",
     paper: { slug: "airline-deregulation", label: "paper on airline deregulation" },
   }
   ```

3. Keep the introduction, personal story and outdoor gallery in [the About page](../src/app/about/page.tsx). Update `newsroomRoles` in [collection.ts](../src/app/writing/collection.ts) when a newspaper role changes. Use the spring semester’s year, such as `"2027"` for 2026–27. Check role labels on a narrow screen.

## Add a newspaper story

1. In [reporting.ts](../src/app/writing/reporting.ts), copy one entry and give it a unique lowercase, hyphenated key. Supply the original title, `issueMonth` in `YYYY-MM` format, section, page numbers, print credit, short summary and an array of paragraphs. Use a single page such as `"9"` or a two-page range such as `"4–5"` with an en dash.
2. Put the small preview in `src/app/writing/print/<slug>.webp`. Import it in [layouts.ts](../src/app/writing/print/layouts.ts) and add it to `previews` under the same key. Put the full scan in `public/writing/advocate/<slug>.webp`. For a two-page spread add `public/writing/advocate/<slug>-continued.webp`.
3. Articles sort newest first. The first entry in the newest issue gets the lead position and its own print image. The three decorative scans at the top are chosen separately in [the Writing page](../src/app/writing/page.tsx).
4. Open `/writing/<slug>`. Compare the text with the original. Check page numbers, credits, keyboard navigation, zoom, both pages where applicable and the return to article text.

## Add a research paper

1. Add an entry to `paperEntries` in [collection.ts](../src/app/writing/collection.ts). Include a unique slug, title, course, `isoDate` in `YYYY-MM-DD` format, summary, photo path, alt text and `pdfDetails`. The displayed date and research order come from `isoDate`. The transit capstone has its own page and a separate entry in that file.
2. Save the original as `public/writing/<slug>.pdf`. For `pdfDetails`, use the page count and file size in decimal KB rounded to the nearest whole number, such as `"9 pages, 243 KB"`.
3. Add a readable HTML version to [the paper components](../src/app/writing/papers/index.tsx). Import it and add its slug to `paperBodies` in [the detail page](../src/app/writing/%5Bslug%5D/page.tsx). Check citations, reading order, page count and the PDF download. The detail route and sitemap both use the collection.

## Add a project

1. Put the slug in one group in [collections.ts](../src/app/my-work/collections.ts). Its position controls the index, related links and sitemap order. If adding a group, give it a stable ID and a title, then add its icon and introduction to `sections` on [the index](../src/app/my-work/page.tsx).
2. Add the title and description to `library` in [projects.ts](../src/app/my-work/projects.ts). Include an HTTPS website only when visitors can use it publicly. If only the source is public, supply a verified `repository` link instead. Leave both out for internal Kent Denver tools.
3. Create `src/app/my-work/<slug>/page.tsx`. Use the same slug in `projectMetadata` and [ProjectFrame](../src/app/my-work/project-frame.tsx). The frame supplies the breadcrumb and related work. Design the body around what someone needed, how the system works and what happened. Link to relevant stories elsewhere on the site.
4. For projects on GitHub, normally check the exact SHA with `git ls-remote --exit-code origin refs/heads/main` in its repository. Export that commit into a fresh temporary directory with `git archive`. A local checkout can have the same commit and still contain an experimental interface. Capture the original UI there with fictional records and simulated providers. Check every screen for private information, including images inside posters and videos. Use working demo states. Keep fixture details out of the public copy and use captions to explain what each image shows. The current Emergency case study and portfolio poster intentionally show the local web and iPhone redesign. Capture those together from an isolated copy of that revision.

   Use [ProjectImage](../src/app/my-work/project-image.tsx) for zoomable images. The index and related links use 16:10 thumbnails at 896 × 560, 640 × 400 and 320 × 200. The [image script](../scripts/optimize-images.js) defaults to `cover.webp`. Choose a dedicated `preview.webp` or a custom crop there when that composition cuts off useful content. Check the actual header and controls at thumbnail size. For article screenshots at least 960 pixels wide, the same command generates uncropped 768-pixel previews (512 for tall phone screens) in `public/my-work/mobile`. Keep the original dimensions in the component so the viewer can open the full image. Replace `my-project` and the input path in these commands.

   ```sh
   bun scripts/optimize-images.js --capture /private/tmp/screen.png my-work/my-project/cover.webp
   bun scripts/optimize-images.js --collection
   bun run test:images
   ```

5. Check the index, breadcrumb, related links and screenshots at desktop and phone widths. Keep an interactive example when a choice helps someone understand the project. If two outcomes make more sense together, show them side by side. Generate the sharing card and set the sitemap date as described [below](#help-people-find-a-page).

The five featured entries share a stop and appear in the carousel in the order of `featuredSlugs` in [collections.ts](../src/app/my-work/collections.ts). Changing that selection also requires updating the image script’s `cards` sources and the [project test](../scripts/test-projects-github.js). Each featured entry needs a public website and alt text. Run `bun run optimize-images` to refresh those cards.

## Add a project to the archive

1. Add the slug to `archiveSlugs` in [collections.ts](../src/app/my-work/collections.ts), the details to [archive.ts](../src/app/my-work/archive/archive.ts) and an icon to [icons.ts](../src/app/my-work/archive/icons.ts). Use `preview` for the basename of a representative screenshot when one exists. On `/my-work#archive` the illustrated stories come first, followed by compact icon links. Each set follows the array order. Run `bun scripts/optimize-images.js --collection` to refresh previews.
2. Create `src/app/my-work/archive/<slug>/page.tsx`. Use the same slug in `archiveMetadata` and the [archive article](../src/app/my-work/archive/archive-article.tsx). The sitemap and the stop need no changes. A longer case study can lay out its own page, as [the history of this site](../src/app/my-work/archive/portfolio-website/page.tsx) does. Wrap its content in [WorkArticle](../src/app/my-work/work-article.tsx) and link its breadcrumb to `/my-work#archive`.
3. If the page had another address, add a permanent redirect to [the Next.js configuration](../next.config.mjs).

## Give a page its stop

Every public page maps to a stop. Hagen and I travel between them. The menu sections are on the main line. My Work and Writing have branches. A trip from My Work to Contact skips the individual categories. The content check fails if a page in the sitemap has no stop.

The [My Work catalog](../src/app/my-work/catalog.ts) assigns each story to Featured, Kent Denver, Community, Personal or Archive. Adding a story to one of these categories needs no new artwork. When adding a category, give it a landmark in the ride and a heading in WorkArticle. Follow these steps for a new stop.

1. Add the stop to [stops.ts](../src/components/ride/stops.ts) in order of `x`, about 700 units from its neighbors. The My Work categories are wider and stand 920 apart. `label` names the page in links. `place` is what’s there, and only the code uses it. Give a category or piece of writing a `branch` and keep it inside that branch’s range. Extend the range and move later stops along if it’s full.
2. Draw a landmark in [landmarks.ts](../src/components/ride/landmarks.ts), or in its own file beside it as the My Work categories do, around `x = 0` with the track at `y = 0`. Make it recognizable without a label. Draw a real place from photos of it, and keep words and numbers for things that add to the scene, like a speed, a price or a score. A stopped train or bus covers the lowest 140 units for a moment. The scene zooms in until a landmark 276 units tall would touch the page’s title, so keep everything in it under that, including smoke and anything that moves. Hagen and I stand between `x = -20` and `x = 80`. At a piece of writing, my bike’s rack is around `x = -104`. Add it to `sights` in [scenery.ts](../src/components/ride/scenery.ts) with the same `branch`. `clear` keeps trees away from it.
3. Check the stop in light and dark mode, on a phone and on a wide screen. Go to it from its section and from another branch. We bike to a piece of writing from Writing and run to a category from My Work. The rules are in [trip.ts](../src/components/ride/trip.ts), and `bun run test:content` checks a trip between every pair of pages.

New articles stop at the newsstand without any changes. Add a new paper’s path to `papers` in `stops.ts` so it stops at the library.

Public utility pages share the airport stop to the left of Home. Add a new one to `utilities` in `stops.ts` and to “About this site” in [the page directory](../src/app/site-pages.ts). Keep its own `h1` on the page. The directory feeds both the map at `/sitemap` and `/sitemap.xml`. The map has room for five branches side by side. Another one needs a color in [the page](../src/app/sitemap/page.tsx) and a narrower column in its stylesheet.

Keep private pages out of both files. Add them to `tools` in `stops.ts`, to the matcher in [the middleware](../src/middleware.ts) and to the menu in [the admin shell](../src/components/admin/admin-shell.tsx), and give them the dashboard’s layout as `/embed` does.

At Union Station, drag the scenery right and select Sitemap. Keyboard users can tab to the same link after the theme control. The airport is in `stations` for travel and captions. The six stops in `mainLine` feed the menu and automatic tour. The A Line runs between the airport and Home, and we fly to the other sections.

A new menu section also needs a `title`, which moves the page’s `h1` into the sky, and a `text` caption for the homepage. The homepage shows one caption at a time beside a button to the page, and we wait at each stop long enough to read it, so keep it under about 25 words. Leave the `h1` out of the page itself. The header has room for six sections. A new section also needs a ride. Put how we get there in `legs` in `trip.ts`, in the same order as the stops. `trip.ts` and [travelers.ts](../src/components/ride/travelers.ts) also pick stops out of `mainLine` by position for the bike racks, bus stops and chairlift, so update those too, or the lift ends up at the wrong pages. Then update the rides that [the ride test](../scripts/test-ride.ts) expects.

## Help people find a page

1. Keep the page’s title and description true to what’s on it. Aim for a title under 60 characters and a description of 50 to 160. In the project, archive and writing lists, an optional `search` replaces either one in search results and shared links only. Published headlines stay as printed on the page.
2. Start `bun run dev`, then run `node scripts/social-images.mjs <path>`. It opens Chrome and draws the page’s sharing card from its stop and `h1`. Run it without a path to redraw every card after changing the scenery. Check the cards in `public/images/social` and commit them.
3. Set `lastModified` in [the sitemap](../src/app/sitemap.ts) when the content changes. Don’t tie it to the build date.
4. If a page moves, add a permanent redirect to [the Next.js configuration](../next.config.mjs).

## Prepare images

- Check permission and credit requirements before adding original photos, illustrations, screenshots or scans. Record attributions on the [credits page](../src/app/credits/page.tsx) or beside the work.
- Remove location and camera metadata from originals before placing them in `public`. Check screenshots at full resolution for names, contact details, account data and private identifiers.
- Add source dimensions or the card’s source filename to [the image script](../scripts/optimize-images.js). Run `bun run optimize-images` to generate the display WebPs and `bun run test:images` to check them. Review crops on mobile and desktop. Keep the larger screenshots available to the viewer. Update [the asset exclusions](../public/.assetsignore) if an authoring source becomes a public download.
- Commit the generated `mobile/` variants alongside the larger display files. The phone portrait uses an 8∶5 crop positioned 20% from the top. Keep the crop in sync with the Home layout when changing that photo.
- Give informative images a short description of what matters in context. Keep purely decorative images out of the reading order. Make essential text and data available outside images.

## Check the changes

Run these commands from the repository root with dependencies installed.

```sh
bun --no-env-file scripts/test-content.ts
bun run test:images
bun run test:projects-github
```

The [content check](../scripts/test-content.ts) checks timeline order and course links, writing slugs and dates, scans, PDF sizes, research photos, project cards and sitemap entries. It runs locally and does not request external sites. Review the text, credits, private details and links yourself. Run [the verification sequence](../DEVELOPMENT.md#validate-a-production-build) before publishing and check the changed pages in the local Worker.
