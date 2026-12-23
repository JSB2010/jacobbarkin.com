import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { pageMetadata } from "@/lib/page-metadata";
import { articles, masthead, papers } from "./collection";
import { previews } from "./print/layouts";
import { PaperPhoto } from "./paper-photo";
import styles from "./writing.module.css";

export const metadata = pageMetadata(
  "Writing and editing",
  `Read Jacob Barkin’s reporting for ${masthead} at Kent Denver and explore his research on transportation, aviation and postwar Gaza.`,
  "/writing",
);

const roles = [
  ["2025", "Staff Writer, News and Features"],
  ["2026", "News Section Editor"],
  ["2027", "Managing Editor-in-Chief"],
];

const transit = {
  slug: "public-transportation",
  title: "How do you get to the slopes without a car?",
  course: "Capstone research",
  date: "January 12, 2024",
  isoDate: "2024-01-12",
  photo: {
    src: "/photos/display/summer.webp",
    alt: "Forested slopes and ridgelines in Breckenridge in summer.",
  },
  summary: "I rely on transit to get around Denver. For my capstone, I looked at what it would take to ride a train to Union Station and a bus to the mountains on a single ticket.",
};

const research = [...papers, transit].sort((a, b) => b.isoDate.localeCompare(a.isoDate));

function NewsroomRoles() {
  return (
    <div className={styles.timeline}>
      <svg className={styles.track} viewBox="0 0 1200 24" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="newsroom-line">
            <stop stopColor="#0ba5ec" /><stop offset="0.5" stopColor="#00a6af" /><stop offset="1" stopColor="#33bc84" />
          </linearGradient>
        </defs>
        <path
          d="M7 22H196Q202 22 207 17L217 7Q222 2 228 2H304Q310 2 315 7L325 17Q330 22 336 22H624Q630 22 635 17L645 7Q650 2 656 2H718Q724 2 729 7L739 17Q744 22 750 22H1200"
          stroke="url(#newsroom-line)" strokeWidth="3" vectorEffect="non-scaling-stroke"
        />
      </svg>
      <ol className={styles.roles} role="list" aria-label="My roles at The Advocate">
        {roles.map(([year, role]) => (
          <li key={year}><time dateTime={year}>{year}</time>{role}</li>
        ))}
      </ol>
    </div>
  );
}

function Newsroom() {
  const [feature, ...more] = articles;
  return (
    <section id="reporting" tabIndex={-1} className={styles.newsroom} aria-labelledby="reporting-title">
      <div className={styles.opening}>
        <div>
          <h2 id="reporting-title">{masthead}</h2>
          <p>
            For Kent Denver’s student newspaper, I’ve asked the Mock Trial team how
            they prepare for a case and a former admissions officer what he learned
            from reading college applications.
          </p>
          <p>
            As an editor, I get to hear about interviews I didn’t conduct. My favorite
            part of an edit is talking through what stood out to the reporter and
            helping them find a way to tell that story in their own voice.
          </p>
        </div>
        <div className={styles.editions} role="img" aria-label="Three of my printed articles in The Advocate.">
          <Image src={previews["new-journalism-course"]} alt="" unoptimized loading="eager" />
          <Image src={previews["college-seminar"]} alt="" unoptimized loading="eager" />
          <Image src={previews["ai-and-kds"]} alt="" unoptimized loading="eager" />
        </div>
      </div>

      <NewsroomRoles />
      <div className={styles.archive}>
        <article className={styles.feature} id={feature.slug} tabIndex={-1} aria-labelledby="feature-title">
          <div>
            <p className={styles.label}>
              <time dateTime={feature.issueMonth}>{feature.issue}</time>
              <span>{feature.section}</span>
            </p>
            <h3 id="feature-title"><Link href={`/writing/${feature.slug}`}>{feature.title}</Link></h3>
            <p>{feature.summary}</p>
            <span className="text-link" aria-hidden="true">Read the article <ArrowRight size={19} /></span>
          </div>
          {feature.slug === "mr-jones" && (
            <figure>
              <Image
                src={previews["mr-jones"]}
                alt="The printed page of Mr. Jones Applies Himself To Kent Denver."
                unoptimized
              />
            </figure>
          )}
        </article>
        <div>
          <h3 className={styles.earlier}>Earlier articles</h3>
          <ul className={styles.stories} role="list">
            {more.map(({ slug, issue, issueMonth, title }) => (
              <li key={slug}>
                <Link id={slug} href={`/writing/${slug}`}>
                  <time dateTime={issueMonth}>{issue}</time>
                  <strong>{title}</strong>
                  <ArrowRight size={20} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Research() {
  return (
    <section className={styles.research} id="research" tabIndex={-1} aria-labelledby="research-title">
      <h2 id="research-title">Research</h2>
      {research.map(({ slug, title, course, isoDate, date, photo, summary }) => {
        const isTransit = slug === transit.slug;
        return (
          <article key={slug} className={styles.paper} id={slug} tabIndex={-1} aria-labelledby={`${slug}-title`}>
            <PaperPhoto photo={photo} />
            <div>
              <p className={styles.label}>
                <time dateTime={isoDate}>{date}</time><span>{course}</span>
              </p>
              <h3 id={`${slug}-title`}><Link href={isTransit ? "/public-transportation" : `/writing/${slug}`}>{title}</Link></h3>
              <p>{summary}</p>
              <span className="text-link" aria-hidden="true">
                {isTransit ? "Paper and presentations" : "Read the paper"} <ArrowRight size={19} />
              </span>
            </div>
          </article>
        );
      })}
    </section>
  );
}

export default function WritingPage() {
  return (
    <div className={`wrap ${styles.index}`} data-portfolio>
      <header className={styles.header}>
        <h1 className="display">Writing and editing</h1>
        <nav aria-label="On this page">
          <a className="text-link" href="#reporting">The Advocate <ArrowDown size={18} aria-hidden="true" /></a>
          <a className="text-link" href="#research">Research <ArrowDown size={18} aria-hidden="true" /></a>
        </nav>
      </header>
      <Newsroom />
      <Research />
    </div>
  );
}
