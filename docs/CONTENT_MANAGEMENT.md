# Publishing content

Keep the homepage about Jacob. Include project detail on the individual case study pages. The [source map](../README.md#where-to-edit) covers each section.

Edit the files below on a review branch. These pages are built from the repository. They need no database export or live credentials. Keep published slugs stable because other pages link to them.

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

1. Add the slug, title, HTTPS website URL, description and card image alt text to [projects.ts](../src/app/projects/projects.ts). The array order controls the carousel.
2. Create `src/app/projects/<slug>/page.tsx`. Use the same slug in `projectMetadata` and the [project frame](../src/app/projects/project-frame.tsx). Design the body around the user’s task, implementation and outcome. Use the shared [screenshot viewer](../src/app/projects/project-image.tsx).
3. Save a sanitized screenshot in `public/projects/<slug>/preview.webp`. Map the slug to `"preview"` in the image script’s `cards` object and regenerate the cards. Check that the live link works on the carousel and case study. Update the expected slugs in [the project test](../scripts/test-projects-github.js).

## Add a project to the archive

1. Add the slug, icon, title and description to [archive.ts](../src/app/projects/archive/archive.ts). The array order controls the cards on `/projects/archive`.
2. Create `src/app/projects/archive/<slug>/page.tsx`. Use the same slug in `archiveMetadata` and the [archive article](../src/app/projects/archive/archive-article.tsx). The sitemap and the stop need no changes. A longer case study can lay out its own page, as [the history of this site](../src/app/projects/archive/portfolio-website/page.tsx) does. Keep its `ArticleJsonLd` and breadcrumb.
3. If the page had another address, add a permanent redirect to [the Next.js configuration](../next.config.mjs).

## Give a page its stop

Every public page is a stop on one line. Hagen and I travel between them. The menu sections are on the main line. Projects and pieces of writing are on branches, so a trip from Projects to Contact passes them by. The content check fails if a page in the sitemap has no stop.

1. Add the stop to [stops.ts](../src/components/ride/stops.ts) in order of `x`, about 700 units from its neighbors. `label` names the page in links. `place` is what’s there, and only the code uses it. Give a project or piece of writing a `branch` and keep it inside that branch’s range. Extend the range and move later stops along if it’s full.
2. Draw a landmark in [landmarks.ts](../src/components/ride/landmarks.ts) around `x = 0` with the track at `y = 0`. A stopped train or bus covers the lowest 140 units for a moment. The scene zooms in until a landmark 276 units tall would touch the page’s title, so keep everything in it under that, including smoke and anything that moves. Hagen and I stand between `x = -20` and `x = 80`. At a piece of writing, my bike’s rack is around `x = -104`. Add it to `sights` in [scenery.ts](../src/components/ride/scenery.ts) with the same `branch`. `clear` keeps trees away from it.
3. Check the stop in light and dark mode, on a phone and on a wide screen. Go to it from its section and from another branch. We bike to a piece of writing from Writing and run to a project from Projects. The rules are in [trip.ts](../src/components/ride/trip.ts), and `bun run test:content` checks a trip between every pair of pages.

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
