import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, TrainFront } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink } from "@/components/external-link";
import { ArticleJsonLd } from "@/components/json-ld";
import { pageMetadata } from "@/lib/page-metadata";
import TransitPaper from "./project-materials";
import styles from "./transit.module.css";

const description =
  "My 2024 capstone on public transportation in Colorado, from a single ticket to Breckenridge to passenger rail along the Front Range.";
const meta = pageMetadata("Colorado public transportation research", description, "/public-transportation");

export const metadata: Metadata = {
  ...meta,
  openGraph: {
    ...meta.openGraph,
    type: "article",
    authors: ["Jacob Barkin"],
    section: "Research",
    publishedTime: "2024-01-12",
  },
};

const originalPaper =
  "https://docs.google.com/document/d/e/2PACX-1vQlbGwHq8AUTKXV0h2dKypdXnucepaBRKKXizWur2H7pe-hf_Zejf5w2hrJfIoN4fP4db9ENy6qHqYM/pub";

// Keep the viewer parameters. The bare OneDrive short links return an error.
const presentations = [
  {
    title: "Capstone Action Piece",
    url: "https://1drv.ms/p/s!Av-6eo6o9gE9gYlXpXRUGVHd2TjNEA?embed=1&em=2&wdAr=1.7777777777777777",
    label: "Fieldwork",
    slides: 9,
  },
  {
    title: "Increasing Public Transportation Ridership in Colorado",
    url: "https://1drv.ms/p/s!Av-6eo6o9gE9gYpXE1OVwenzG1vWJw?embed=1&em=2&wdAr=1.7777777777777777",
    label: "Final presentation",
    slides: 13,
  },
];

function StationPhoto() {
  const track = "M0 50H169Q181 50 191 40L213 18Q223 8 235 8H328Q340 8 350 18L372 40Q382 50 394 50H600";
  return (
    <div className={styles.station}>
      <Image
        src="/photos/display/canopy.webp"
        alt="The illuminated Union Station sign framed by the canopy above Denver’s train platforms"
        fill
        unoptimized
        loading="eager"
        fetchPriority="high"
      />
      <div className={styles.route} aria-hidden="true">
        <svg viewBox="0 0 600 50" fill="none" preserveAspectRatio="none">
          <path d={track} stroke="white" strokeWidth="9" vectorEffect="non-scaling-stroke" />
          <path d={track} stroke="currentColor" strokeWidth="4" vectorEffect="non-scaling-stroke" />
        </svg>
        <span><TrainFront size={21} /></span>
      </div>
    </div>
  );
}

function Presentations() {
  return (
    <section className={styles.presentations} aria-labelledby="presentations">
      <div>
        <p className="eyebrow">Presentations</p>
        <h2 id="presentations" tabIndex={-1}>A day on RTD</h2>
        <p>
          On April 11, I took buses and light rail to the Colorado Department of
          Transportation’s headquarters, RTD’s Mariposa Rail Yard and the District
          Shops. I got to sit in on a staff meeting and meet the people working on
          passenger rail in Colorado.
        </p>
      </div>
      <ul role="list">
        {presentations.map(({ title, url, label, slides }) => (
          <li key={url}>
            <ExternalLink href={url}>
              <span>{label} · PowerPoint · {slides} slides</span>
              <strong>{title}</strong>
              <ArrowUpRight size={24} aria-hidden="true" />
            </ExternalLink>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function PublicTransportationPage() {
  const back = (
    <Link href="/writing#public-transportation" className="text-link">
      <ArrowLeft size={19} aria-hidden="true" /> Back to Writing
    </Link>
  );

  return (
    <div className={`wrap ${styles.page}`} data-portfolio>
      <ArticleJsonLd type="ScholarlyArticle" title="Public Transportation In Colorado: The Problems and Solutions"
        description={description} path="/public-transportation" trail={[["Writing", "/writing"]]}
        details={{ datePublished: "2024-01-12" }} />
      {back}
      <div className={styles.intro}>
        <div>
          <p className="eyebrow">Public transportation in Colorado</p>
          <h1 className="display">How do you get to the slopes without a car?</h1>
          <p className="lead">
            I love skiing at Breckenridge, and I rely on transit to get around
            Denver. I wanted to know what it would take to ride a train to Union
            Station and a bus to the mountains on a single ticket.
          </p>
          <nav aria-label="Capstone materials">
            <a href="#paper" className="cta">
              Read the paper <ArrowDown size={18} aria-hidden="true" />
            </a>
            <a href="#presentations" className="text-link">
              Presentations <ArrowDown size={18} aria-hidden="true" />
            </a>
          </nav>
        </div>
        <StationPhoto />
      </div>

      <article className={styles.article} aria-labelledby="paper">
        <p className="eyebrow">Capstone research paper</p>
        <h2 id="paper" tabIndex={-1}>
          Public Transportation In Colorado: The Problems and Solutions
        </h2>
        <p className={styles.byline}>
          <strong>By Jacob Barkin</strong>
          <time dateTime="2024-01-12">January 12, 2024</time>
        </p>
        <div className={styles.sources}>
          <ExternalLink className="text-link" href={originalPaper}>
            Original Google Doc <ArrowUpRight size={18} aria-hidden="true" />
          </ExternalLink>
          <a className="text-link" href="#works-cited">
            Works Cited <ArrowDown size={18} aria-hidden="true" />
          </a>
        </div>
        <div className={styles.body}>
          <TransitPaper />
        </div>
      </article>

      <Presentations />
      <div className={styles.end}>
        {back}
        <Link href="/contact" className="text-link">
          Talk with me about transit <ArrowRight size={19} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
