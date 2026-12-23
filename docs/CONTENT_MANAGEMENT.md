# Publishing content

Keep the homepage about Jacob. Include project detail on the individual case study pages. The [source map](../README.md#where-to-edit) covers each section.

## Add a newspaper story

1. Add a unique slug to [`reporting.ts`](../src/app/writing/reporting.ts) with the original article text, issue month, page numbers and credits. The writing collection sorts stories by issue month.
2. Import a small preview into [`print/layouts.ts`](../src/app/writing/print/layouts.ts) and register the same slug. Put the full scan in `public/writing/advocate/<slug>.webp`. A two-page spread uses an en dash in its page range and a second file named `<slug>-continued.webp`.
3. Check both the text and the print reader. Verify page numbers, image credits, zoom, keyboard navigation, the continuation page and the return to article text.

## Add a research paper

Add the paper metadata to [the writing collection](../src/app/writing/collection.ts) and a readable HTML version to [the paper components](../src/app/writing/papers/index.tsx). Register the component in the `paperBodies` mapping in `src/app/writing/[slug]/page.tsx`. Add the original PDF to `public/writing/<slug>.pdf`. Check the title, file size, page count, links, citations and reading order.

## Add a project

Add a [project entry](../src/app/projects/projects.ts) and a matching `src/app/projects/<slug>/page.tsx`. Use the shared [project frame](../src/app/projects/project-frame.tsx) and [screenshot viewer](../src/app/projects/project-image.tsx). Show the user’s task, the implementation and the result. Check that the live link appears on the carousel and case study. Update the expected project slugs in [the project test](../scripts/test-projects-github.js).

## Prepare images

- Check permission and credit requirements before adding original photos, illustrations, screenshots or scans. Record attributions on the [credits page](../src/app/credits/page.tsx) or beside the work.
- Remove location and camera metadata from originals before placing them in `public`. Check screenshots at full resolution for names, contact details, account data and private identifiers.
- Add source dimensions or the card’s source filename to [the image script](../scripts/optimize-images.js). Run `bun run optimize-images` to generate the display WebPs and `bun run test:images` to check them. Review crops on mobile and desktop. Keep the larger screenshots available to the viewer.
- Give informative images a short description of what matters in context. Keep purely decorative images out of the reading order. Make essential text and data available outside images.

Run [the verification sequence](../DEVELOPMENT.md#validate-a-production-build) and check the new route in the sitemap and the local Worker.
