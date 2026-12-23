import Image from "next/image";
import { Expand, PanelsTopLeft } from "lucide-react";
import { ArchiveArticle } from "@/components/archive/archive-article";
import { pageMetadata } from "@/lib/page-metadata";

const title = "Two earlier versions of this site";

export const metadata = pageMetadata(
  title,
  "A look back at my original HTML homepage and the version I rebuilt with Next.js, with screenshots of both designs.",
  "/portfolio-website",
);

export default function PortfolioWebsitePage() {
  return (
    <ArchiveArticle
      title={title}
      icon={PanelsTopLeft}
      lead="For a while, this site checked your clock before it said hello. That little detail survived a complete rewrite."
      resources={[
        { label: "This site’s source code on GitHub", href: "https://github.com/JSB2010/jacobbarkin.com" },
        { label: "Next.js documentation", href: "https://nextjs.org/docs" },
      ]}
    >
      <h2>The original homepage</h2>
      <p>
        I built the first version with HTML, CSS and JavaScript. I put my
        photo in front of layers of blue mountains and wrote a greeting
        that changed with the time of day.
      </p>
      <HomepageScreenshot
        src="/images/portfolio-screenshots/Old website screenshot.png"
        alt="A portrait on the left and a greeting on the right, with layers of blue mountains behind them."
        label="Enlarge original homepage"
      />
      <h2>Rebuilding with Next.js</h2>
      <p>
        As I added pages, I kept running into the same problem. If I changed
        something as small as a link in the navigation, I had to make sure
        the change worked on every page. The light and dark themes had
        their own sets of styles to keep in sync, too.
      </p>
      <p>
        I rebuilt the site with Next.js and TypeScript so the pages could
        share a single layout. I used Tailwind CSS and shadcn/ui for the
        controls, including a theme switcher that could follow the settings
        on your device.
      </p>
      <HomepageScreenshot
        src="/images/portfolio-screenshots/New website screenshot.png"
        alt="The same evening greeting in a pale blue panel, with my photo on the right and a theme switcher in the header."
        label="Enlarge Next.js homepage"
      />
    </ArchiveArticle>
  );
}

function HomepageScreenshot({ src, alt, label }: { src: string; alt: string; label: string }) {
  return (
    <a className="group block cursor-zoom-in rounded-xl" href={src}>
      <Image
        src={src}
        alt={alt}
        width={3024}
        height={1784}
        sizes="(max-width: 840px) 88vw, 736px"
        quality={90}
        loading="eager"
        className="h-auto w-full rounded-xl border border-[var(--line)]"
      />
      <span className="text-link mt-1 text-base group-hover:decoration-current">
        <Expand size={16} aria-hidden="true" />
        {label}
      </span>
    </a>
  );
}
