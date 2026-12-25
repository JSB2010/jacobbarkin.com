import type { Metadata } from "next";
import { ArrowLeft, Download } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleJsonLd } from "@/components/json-ld";
import { pageMetadata, siteUrl, type SearchText } from "@/lib/page-metadata";
import { articles, masthead, papers, type PaperSlug } from "../collection";
import { getPrintLayout } from "../print/layouts";
import { PrintReader } from "../print/print-reader";
import { PaperPhoto } from "../paper-photo";
import { AirlinePaper, GazaPaper } from "../papers";
import styles from "./article.module.css";

type Props = { params: Promise<{ slug: string }> };
const pieces = [...articles, ...papers];
const paperBodies = {
  "postwar-gaza": <GazaPaper />,
  "airline-deregulation": <AirlinePaper />,
} satisfies Record<PaperSlug, React.ReactElement>;

export const dynamicParams = false;

export function generateStaticParams() {
  return pieces.map(({ slug }) => ({ slug }));
}

async function getPiece({ params }: Props) {
  const { slug } = await params;
  return pieces.find((piece) => piece.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const piece = await getPiece(props);
  const search: SearchText = piece.search ?? {};
  const meta = pageMetadata(search.title ?? piece.title, search.description ?? piece.summary, `/writing/${piece.slug}`);
  return {
    ...meta,
    openGraph: {
      ...meta.openGraph,
      type: "article",
      authors: ["Jacob Barkin"],
      section: "course" in piece ? piece.course : piece.section,
      publishedTime: "isoDate" in piece ? piece.isoDate : undefined,
    },
  };
}

function ReportingText({ article }: { article: (typeof articles)[number] }) {
  // The closing thought in this quotation is italicized in the printed interview.
  const emphasis = "I have my thing; I’m going to do these shows and I’m going to focus on theater.";
  return (
    <>
      {article.paragraphs.map((paragraph, index) => {
        if (article.slug === "mr-ates" && paragraph.includes(emphasis)) {
          const [before, after] = paragraph.split(emphasis);
          return <p key={index}>{before}<em>{emphasis}</em>{after}</p>;
        }
        return <p key={index}>{paragraph}</p>;
      })}
      <p className={styles.credit}>
        <cite>{masthead}</cite>, {article.issue}, {article.citation}. {article.credit} in the print edition.
      </p>
    </>
  );
}

export default async function WritingDetailPage(props: Props) {
  const piece = await getPiece(props);
  const isPaper = "course" in piece;
  const print = isPaper ? null : getPrintLayout(piece.slug, piece.pages);
  const back = (
    <Link href={`/writing#${piece.slug}`} className={`text-link ${styles.back}`}>
      <ArrowLeft size={19} aria-hidden="true" /> Back to Writing
    </Link>
  );

  return (
    <div className={`wrap ${styles.reading}`} data-portfolio>
      {back}
      <ArticleJsonLd type={isPaper ? "ScholarlyArticle" : "NewsArticle"} title={piece.title}
        description={piece.summary} path={`/writing/${piece.slug}`} trail={[["Writing", "/writing"]]}
        details={isPaper ? {
          datePublished: piece.isoDate,
          encoding: { "@type": "MediaObject", contentUrl: `${siteUrl}/writing/${piece.slug}.pdf`, encodingFormat: "application/pdf" },
        } : {
          // The paper gives a month, not a day.
          datePublished: piece.issueMonth,
          articleSection: piece.section,
          pagination: piece.pages,
          isPartOf: { "@type": "Newspaper", name: masthead },
        }} />
      <article>
        <header className={print ? `${styles.intro} ${styles.withPrint}` : styles.intro}>
          <div>
            <p className={styles.source}>{isPaper ? piece.course : masthead}</p>
            <h1>{piece.title}</h1>
            <p className={styles.byline}>
              <strong>By Jacob Barkin</strong>
              {isPaper ? <time dateTime={piece.isoDate}>{piece.date}</time> : <time dateTime={piece.issueMonth}>{piece.issue}</time>}
            </p>
            <p className={styles.summary}>{piece.summary}</p>
            {isPaper && (
              <a className={styles.download} href={`/writing/${piece.slug}.pdf`} download>
                <Download size={19} aria-hidden="true" />
                Download the paper <span>(PDF, {piece.pdfDetails})</span>
              </a>
            )}
          </div>
          {!isPaper && print && <PrintReader {...print} title={piece.title} issue={piece.issue} />}
        </header>
        {isPaper ? <PaperPhoto photo={piece.photo} wide /> : <div className={styles.divider} aria-hidden="true" />}
        <div id="article-text" className={styles.articleBody} tabIndex={-1}>
          {isPaper ? paperBodies[piece.slug] : <ReportingText article={piece} />}
        </div>
      </article>
      {back}
    </div>
  );
}
