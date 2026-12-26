"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Search } from "lucide-react";
import { GitHubIcon } from "@/components/github-icon";
import { getLanguageColor } from "@/lib/languages";
import { useHydrated } from "@/hooks/use-hydrated";
import { ExternalLink } from "@/components/external-link";
import { filterRepositories, selectedRepositories, type PublicRepository } from "./github-data";
import styles from "./github-repos.module.css";

const previewCount = 5;
const dateFormat = new Intl.DateTimeFormat("en-US", {
  year: "numeric", month: "short", day: "numeric", timeZone: "UTC",
});

function isReviewedRepository(value: unknown): value is PublicRepository {
  if (!value || typeof value !== "object") return false;
  const repo = value as Partial<PublicRepository>;
  return selectedRepositories.some(entry => entry.id === repo.id && entry.name === repo.name)
    && typeof repo.description === "string" && typeof repo.language === "string"
    && typeof repo.pushed === "string" && Number.isFinite(Date.parse(repo.pushed));
}

export function GitHubRepos() {
  const ready = useHydrated();
  const [repos, setRepos] = useState(selectedRepositories);
  const [stale, setStale] = useState(false);
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState("");
  const [sort, setSort] = useState("recent");
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      controller.abort();
      setStale(true);
    }, 8000);
    async function refresh() {
      try {
        const response = await fetch("/api/github-repos", { signal: controller.signal });
        if (!response.ok) throw new Error("Cannot refresh repositories");
        const data: { repos?: unknown; stale?: unknown } = await response.json();
        if (!Array.isArray(data?.repos) || !data.repos.every(isReviewedRepository)
          || typeof data.stale !== "boolean") throw new Error("Invalid repository data");
        setRepos(data.repos);
        setStale(data.stale);
      } catch {
        if (!controller.signal.aborted) setStale(true);
      } finally {
        window.clearTimeout(timeout);
      }
    }
    void refresh();
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  const languages = [...new Set(repos.map((repo) => repo.language))].sort();
  const activeLanguage = languages.includes(language) ? language : "";
  const matches = filterRepositories(repos, query, activeLanguage, sort);

  return (
    <section className={styles.directory} id="github" aria-labelledby="github-heading">
      <header className={styles.heading}>
        <h2 id="github-heading">Code on GitHub</h2>
        <ExternalLink className="text-link" href="https://github.com/JSB2010">
          <GitHubIcon width={21} aria-hidden /> @JSB2010 <ArrowUpRight size={19} aria-hidden />
        </ExternalLink>
      </header>

      {ready && repos.length > 0 && (
        <div className={styles.filters}>
          <div className={styles.search}>
            <Search size={19} aria-hidden />
            <input ref={search} type="search" aria-label="Search repositories" placeholder="Search"
              value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
          <div className={styles.dropdown}>
            <select aria-label="Filter by language" value={activeLanguage}
              onChange={(event) => setLanguage(event.target.value)}>
              <option value="">All languages</option>
              {languages.map((option) => <option key={option}>{option}</option>)}
            </select>
            <ChevronDown size={18} aria-hidden />
          </div>
          <div className={styles.dropdown}>
            <select aria-label="Sort repositories" value={sort}
              onChange={(event) => setSort(event.target.value)}>
              <option value="recent">Last updated</option>
              <option value="name">Name A–Z</option>
            </select>
            <ChevronDown size={18} aria-hidden />
          </div>
        </div>
      )}

      {stale && repos.length > 0 && <p className={styles.note}>Showing a saved list while GitHub updates are unavailable.</p>}
      <p className="sr-only" role="status">
        {stale && "GitHub updates are unavailable. "}
        {matches.length} {matches.length === 1 ? "repository" : "repositories"} found.
      </p>
      {matches.length > 0 ? (
        <div id="repo-list">
          <RepositoryList repos={matches.slice(0, previewCount)} />
          {matches.length > previewCount && (
            <details className={styles.extra} key={JSON.stringify([query, activeLanguage, sort])}
              onToggle={event => {
                if (event.currentTarget.open) {
                  event.currentTarget.querySelector("li")?.scrollIntoView({ block: "nearest" });
                }
              }}>
              <summary className={`text-link ${styles.more}`}>
                <span>Show all {matches.length} repositories</span>
                <span>Show fewer repositories</span>
                <ChevronDown size={19} aria-hidden />
              </summary>
              <RepositoryList repos={matches.slice(previewCount)} />
            </details>
          )}
        </div>
      ) : repos.length ? (
        <div className={styles.empty}>
          No repositories match those filters.
          <button type="button" className="text-link" onClick={() => {
            setQuery("");
            setLanguage("");
            search.current?.focus();
          }}>Clear filters</button>
        </div>
      ) : <p className={styles.note}>Visit my GitHub profile to see my public repositories.</p>}
    </section>
  );
}

function RepositoryList({ repos }: { repos: PublicRepository[] }) {
  return (
    <ul className={styles.results}>
      {repos.map((repo) => (
        <li key={repo.id}>
          <ExternalLink href={`https://github.com/JSB2010/${repo.name}`}>
            <span className={styles.name}>{repo.name}</span>
            <span className={styles.description}>{repo.description}</span>
            <span className={styles.language}>
              <span aria-hidden style={{ backgroundColor: getLanguageColor(repo.language) }} />
              {repo.language}
            </span>
            <time dateTime={repo.pushed}>
              <span className="sr-only">Last pushed </span>
              {dateFormat.format(new Date(repo.pushed))}
            </time>
            <ArrowUpRight size={21} aria-hidden />
          </ExternalLink>
        </li>
      ))}
    </ul>
  );
}
