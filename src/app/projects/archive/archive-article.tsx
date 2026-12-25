import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { ArticleJsonLd } from "@/components/json-ld";
import { archive, type ArchiveSlug } from "./archive";

type ArchiveArticleProps = {
  slug: ArchiveSlug;
  lead: string;
  children: ReactNode;
  resources: readonly { label: string; href: string }[];
};

export function ArchiveArticle({
  slug,
  lead,
  children,
  resources,
}: ArchiveArticleProps) {
  const { title, description, icon: Icon } = archive.find((item) => item.slug === slug)!;
  return (
    <article className="wrap wrap-anywhere">
      <ArticleJsonLd title={title} description={description} path={`/projects/archive/${slug}`}
        trail={[["Projects", "/projects"], ["Archive", "/projects/archive"]]} />
      <div className="mx-auto max-w-[46rem] py-12 md:py-20">
        <header className="grid gap-5">
          <nav className="eyebrow flex flex-wrap items-center gap-x-2.5" aria-label="Breadcrumb">
            <Icon size={21} aria-hidden="true" />
            <Link className="inline-flex min-h-11 items-center hover:underline" href="/projects">Projects</Link>
            <span aria-hidden="true">/</span>
            <Link className="inline-flex min-h-11 items-center hover:underline" href="/projects/archive">Archive</Link>
            <svg aria-hidden="true" width="82" height="22" viewBox="0 0 82 22" fill="none" strokeWidth="2.5">
              <path d="M2 16H31Q34 16 37 13L41 9" stroke="var(--green)" strokeLinecap="round" />
              <path d="M41 9Q44 6 47 6H73" stroke="var(--blue)" />
              <circle cx="76" cy="6" r="3.5" stroke="var(--blue)" />
            </svg>
          </nav>
          <h1 className="display">{title}</h1>
          <p className="lead text-pretty">{lead}</p>
        </header>

        <div className="space-y-5 text-pretty text-lg leading-relaxed [&>h2]:mt-10 [&>h2]:mb-3 [&>h2]:text-2xl [&>h2]:font-semibold [&>h2]:tracking-tight">
          {children}
        </div>

        <footer id="resources-section" className="mt-10 border-t border-[var(--line)] pt-7">
          <h2 className="mb-2 text-xl font-semibold tracking-tight">Related links</h2>
          <ul>
            {resources.map(({ label, href }) => (
              <li key={href}>
                <a className="text-link" href={href}>
                  {label}
                  <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <Link className="text-link mt-6" href="/projects/archive">
            More from the archive <ArrowRight size={19} aria-hidden="true" />
          </Link>
        </footer>
      </div>
    </article>
  );
}
