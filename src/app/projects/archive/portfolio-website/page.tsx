import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ArticleJsonLd } from "@/components/json-ld";
import { ProjectImage } from "../../project-image";
import project from "../../project.module.css";
import { archive, archiveMetadata } from "../archive";
import styles from "./versions.module.css";

const slug = "portfolio-website";
const { title, description } = archive.find(item => item.slug === slug)!;
const images = `/projects/${slug}`;
// Every desktop screenshot is a 1440 by 900 window at 1.5x.
const screen = { width: 2160, height: 1350 };

export const metadata = archiveMetadata(slug);

const stages = [
  {
    date: "2024-11-09", label: "November 9, 2024", src: "first-night",
    alt: "A white page with my name in blue, the words Student at Kent Denver and three gray boxes.",
    caption: "The first night, with 314 lines of CSS.",
  },
  {
    date: "2024-11-22", label: "November 22, 2024", src: "two-weeks",
    alt: "The same layout with a floating menu, a logo, icons and five white cards.",
    caption: "Two weeks in, with 4,340 lines.",
  },
  {
    date: "2025-03-09", label: "March 9, 2025", src: "first-mountains",
    alt: "Gray and green mountains behind the cards, with my name in a blue and green gradient.",
    caption: "The first mountains, with 5,798 lines.",
  },
  {
    date: "2025-04-27", label: "April 27, 2025", src: "snowcaps",
    alt: "Blue mountains with snowcaps behind five tinted cards.",
    caption: "Snowcaps and a new typeface, with 14,055 lines.",
  },
];

const names = [
  { version: "First night", size: 32, className: styles.arial },
  { version: "Last HTML version", size: 80, className: styles.gradient },
  { version: "Next.js", size: 48, className: styles.system },
  { version: "Redesign", size: 194, className: styles.current },
];

const versions = ["HTML", "Next.js", "Redesign"];
const comparison = [
  ["On this domain", "November 2024 to May 2025", "May 2025 to December 2026", "Since December 2026"],
  ["Built with", "HTML, CSS and JavaScript", "Next.js, Tailwind CSS and shadcn/ui", "Next.js, CSS modules and a canvas"],
  ["Hosted on", "GitHub Pages", "Cloudflare Pages, then Workers", "Cloudflare Workers"],
  ["Contact form", "Firebase", "Appwrite, then Cloudflare D1", "Cloudflare D1"],
  ["Typeface", "Arial, then Inter", "Your device’s own", "Inter"],
  ["Behind my name", "Layers of mountains", "A pale blue panel", "Denver and the Rockies, by train"],
  ["First words", "Student at Kent Denver, then a greeting for the time of day", "A greeting for the time of day", "Hi, I’m Jacob Barkin"],
];

export default function PortfolioWebsitePage() {
  return (
    <article className={`${project.story} ${styles.versions}`}>
      <ArticleJsonLd title={title} description={description} path={`/projects/archive/${slug}`}
        trail={[["Projects", "/projects"], ["Archive", "/projects/archive"]]} />
      <div className={`wrap ${project.top}`}>
        <nav className={project.path} aria-label="Breadcrumb">
          <Link href="/projects">Projects</Link>
          <span aria-hidden="true">/</span>
          <Link href="/projects/archive">Archive</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">This site</span>
        </nav>
        <a className="text-link" href="https://github.com/JSB2010/jacobbarkin.com" target="_blank" rel="noopener noreferrer">
          Source code <ArrowUpRight size={18} aria-hidden />
          <span className="sr-only"> on GitHub (opens in a new tab)</span>
        </a>
      </div>

      <header className={`wrap ${styles.opening}`}>
        <div className={styles.copy}>
          <h1>{title}</h1>
          <p>
            I started this site on a Saturday night in November 2024, when I was
            a freshman. It was four HTML pages with my name in blue and three
            gray boxes.
          </p>
          <p>
            I’ve rebuilt it twice since then. In May 2025 I moved it to Next.js,
            and in December 2026 it became the train line at the top of this page.
          </p>
          <p>
            Every version is still in the site’s Git history. The screenshots
            here come from running the old code again.
          </p>
        </div>
        <ProjectImage
          src={`${images}/cover.webp`}
          width={1900}
          height={1329}
          alt="Three phones side by side. The first shows my photo over blue mountains, the second a pale blue panel and the third a train passing the State Capitol."
          caption="The homepage on a phone in HTML, in Next.js and after the redesign."
        />
      </header>

      <section className={styles.band}>
        <div className="wrap">
          <div className={styles.split}>
            <h2>One Saturday night in HTML</h2>
            <div className={styles.copy}>
              <p>
                The first page was 98 lines long. Within an hour I had four pages,
                one stylesheet and a file pointing the site at jacobbarkin.com.
              </p>
              <p>
                Two days later I added a line under my name that checked your
                clock. In the morning it said good morning. After nine at night it
                said, “Good night! Have a look at my achievements.”
              </p>
              <p>
                By November 22 the site had a contact form, a logo, a floating menu
                and a dark mode. The next commit isn’t until March, when I put mountains
                behind my name and then kept adding to them.
              </p>
            </div>
          </div>
          <ol className={styles.stages}>
            {stages.map(({ date, label, src, alt, caption }) => (
              <li key={date}>
                <time dateTime={date}>{label}</time>
                <ProjectImage src={`${images}/${src}.webp`} {...screen} alt={alt} caption={caption} />
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={`wrap ${styles.chapter}`}>
        <div className={styles.split}>
          <h2>16,600 lines of CSS</h2>
          <div className={styles.copy}>
            <p>
              Dark mode was the hard part. The layers I kept adding covered each
              other up at night, so I wrote more files to fix them. On March 10 I
              added <code>dark-overlay-killer.css</code>,{" "}
              <code>emergency-overlay-killer.js</code> and{" "}
              <code>absolute-final-fix.css</code> in a single commit.
            </p>
            <p>
              It wasn’t the final fix. When I redid the design in April, it came
              with a file called <code>theme-selector-fix.css</code>.
            </p>
            <p>
              The last HTML version had pine trees, clouds, drifting dots and my
              photo in front of it all. It took nine HTML files, nine scripts and
              14 stylesheets, and the stylesheets alone ran to 16,600 lines.
            </p>
          </div>
        </div>
        <div className={styles.pair}>
          <ProjectImage src={`${images}/html.webp`} {...screen}
            alt="My photo and name over layers of blue mountains, with pine trees, clouds and dots."
            caption="The last HTML homepage, from April 27, 2025." />
          <ProjectImage src={`${images}/html-night.webp`} {...screen}
            alt="The same homepage at night. The label on the View My Projects button is almost the same color as the button."
            caption="The same page in dark mode. Look for the words on the green button." />
        </div>
      </section>

      <section className={styles.band}>
        <div className="wrap">
          <div className={styles.split}>
            <h2>Starting over with Next.js</h2>
            <div className={styles.copy}>
              <p>
                Five days later I started again. Each HTML page had been loading its
                menu and footer from separate files with JavaScript. In Next.js,
                every page shares one layout. Tailwind CSS and shadcn/ui took over
                most of the styling, and by the end this version had 908 lines of
                CSS.
              </p>
              <p>
                Moving the contact form was harder than moving the pages. On the night
                of May 3 I committed 19 changes to it. I kept trying to make it work
                with Firebase, then switched to Appwrite at 12:31 in the morning. In
                December 2025 I moved the messages to Cloudflare, where they are today.
              </p>
              <p>
                The mountains didn’t make the trip. My name, my photo and the
                greeting went into a pale blue panel, and almost everything else went
                into cards. It was easier to read. But the projects page showed a
                gradient and an icon for each project, and you had to take my word
                for the rest.
              </p>
              <p>
                This version also became more than a set of pages. I added a private
                inbox for messages, a credit line for sites I build and a page
                of email signatures. They all came along to the redesign.
              </p>
            </div>
          </div>
          <div className={styles.pair}>
            <ProjectImage src={`${images}/next.webp`} {...screen}
              alt="My name, job title, interests and photo in a pale blue panel on a white page."
              caption="The Next.js homepage in November 2026, still saying good evening." />
            <ProjectImage src={`${images}/next-projects.webp`} {...screen}
              alt="Three project cards, each with a white icon on a blue, green or purple gradient."
              caption="Its projects page. None of these pictures show the project." />
          </div>
        </div>
      </section>

      <section className={`wrap ${styles.chapter}`}>
        <div className={styles.split}>
          <h2>A stop for every page</h2>
          <div className={styles.copy}>
            <p>
              I can’t drive because of my vision, so I take public transit whenever
              I can. In the redesign, the whole site is one trip. The homepage is
              Union Station. Advocacy is the State Capitol, Writing is Kent Denver
              and About is Breckenridge. When you click a link, my dog Hagen and I
              head there by light rail, bike, bus or chairlift, on skis or on foot.
              If it’s more than one section away, we fly.
            </p>
            <p>
              Dark mode turns the scene to night and lights the windows. You can
              pause the trip, and we stay put if your device is set to reduce
              motion. If your browser can’t draw the scene, the page still works
              without it.
            </p>
            <p>
              There’s less running behind it, too. In the Next.js version, 85 files
              were marked to run in your browser. Now it’s 42, including the whole trip.
            </p>
          </div>
        </div>
        <div className={styles.pair}>
          <ProjectImage src={`${images}/train.webp`} {...screen}
            alt="Hi, I’m Jacob Barkin in large white letters above a light rail train at the State Capitol."
            caption="The redesigned homepage, with the train at the State Capitol." />
          <ProjectImage src={`${images}/train-night.webp`} {...screen}
            alt="The same scene at night with lit windows, stars and a glowing gold dome."
            caption="The same stop in dark mode." />
        </div>
      </section>

      <section className={styles.band}>
        <div className="wrap">
          <div className={styles.split}>
            <h2>What stayed</h2>
            <div className={styles.copy}>
              <p>
                Home, About, Projects and Contact were the first four pages, and
                they’re all still in the menu. My{" "}
                <Link href="/public-transportation">public transit research</Link> has
                been here since the third day. The{" "}
                <Link href="/projects/archive/macbook-pro-opencore">MacBook</Link> and{" "}
                <Link href="/projects/archive/macos-apple-tv">Apple TV</Link> projects
                date from that first November, too.
              </p>
              <p>
                The first About page began with my vision and the iPad I needed in
                elementary school to see the board. My story on the homepage still
                starts there.
              </p>
              <p>
                My name was blue on the first night and picked up green in March 2025.
                It’s still both colors in the menu. The size is what kept changing.
              </p>
            </div>
          </div>
          <figure className={styles.names}>
            <figcaption>My name on each homepage, to scale, from a window 1,440 pixels wide</figcaption>
            <ol>
              {names.map(({ version, size, className }) => (
                <li key={version}>
                  <p>{version} <span>{size} pixels</span></p>
                  <div aria-hidden="true" className={className} style={{ "--size": size } as CSSProperties} />
                </li>
              ))}
            </ol>
          </figure>
        </div>
      </section>

      <section className={`wrap ${styles.chapter}`}>
        <div className={styles.split}>
          <h2>How my design changed</h2>
          <div className={styles.copy}>
            <h3>The scenery means something</h3>
            <p>
              The first mountains could have been anywhere. Now the skyline is
              Denver, the mountains are Breckenridge and Boreas Pass, and each
              landmark tells you which page you’re on.
            </p>
            <h3>You can read the buttons</h3>
            <p>
              The main button on the last HTML homepage was blue text on a blue and
              green gradient, with a contrast of about 1.5 to 1. Accessibility
              guidelines ask for at least 4.5 to 1. A little further down, the same
              page rated my accessibility skills at 85%. The main button on the
              homepage now is 4.9 to 1.
            </p>
            <h3>The work speaks for itself</h3>
            <p>
              In HTML, I gave myself percentages. JavaScript was 80 and Python was 75.
              In Next.js, I listed 16 skills without the numbers. Now there’s no
              skills section. There are screenshots of the projects and a page about
              how I built each one.
            </p>
          </div>
        </div>
        <div className={styles.single}>
          <ProjectImage src={`${images}/train-projects.webp`} {...screen}
            alt="The current projects page, with a laptop beside the train and cards that show screenshots of each project."
            caption="The projects page now, with the projects on it." />
        </div>
      </section>

      <section className={styles.band} aria-labelledby="comparison">
        <div className={`wrap ${styles.comparison}`}>
          <h2 id="comparison">Side by side</h2>
          <table>
            <thead>
              <tr>
                <td />
                {versions.map(version => <th key={version} scope="col">{version}</th>)}
              </tr>
            </thead>
            <tbody>
              {comparison.map(([label, ...cells]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {cells.map((cell, index) => (
                    <td key={versions[index]}><span aria-hidden="true">{versions[index]}</span>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <Link className="text-link" href="/projects/archive">
            More from the archive <ArrowRight size={19} aria-hidden />
          </Link>
        </div>
      </section>
    </article>
  );
}
