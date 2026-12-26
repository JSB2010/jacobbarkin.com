"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./index.module.css";

export function ProjectCarousel({ children }: { children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const [range, setRange] = useState({ first: 1, last: 1, total: 0 });

  useEffect(() => {
    const list = track.current;
    if (!list) return;
    const measure = () => {
      const cards = Array.from(list.children);
      const bounds = list.getBoundingClientRect();
      // Count cards whose centers are visible, including while swiping.
      const visible = cards.filter(card => {
        const { left, width } = card.getBoundingClientRect();
        return left + width / 2 >= bounds.left && left + width / 2 <= bounds.right;
      });
      if (!visible.length) return;
      const first = cards.indexOf(visible[0]) + 1;
      const last = first + visible.length - 1;
      setRange(old => old.first === first && old.last === last && old.total === cards.length
        ? old : { first, last, total: cards.length });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    if (list.firstElementChild) observer.observe(list.firstElementChild);
    list.addEventListener("scroll", measure, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      list.removeEventListener("scroll", measure);
    };
  }, []);

  function move(direction: number) {
    const list = track.current;
    if (!list || (direction > 0 && range.last >= range.total)) return;
    const target = list.children[range.first - 1 + direction];
    if (!target) return;
    list.scrollBy({ left: target.getBoundingClientRect().left - list.getBoundingClientRect().left });
  }

  return (
    <section id="featured" className={styles.carousel} aria-label="Featured" aria-roledescription="carousel" data-ready={range.total > 0}>
      <h2>Featured</h2>
      <div className={styles.controls}>
        <span aria-live="polite" aria-atomic="true">
          {range.total > 0 && (
            <><span className="sr-only">Items </span>{range.first}{range.last > range.first && `–${range.last}`} of {range.total}</>
          )}
        </span>
        <button type="button" aria-label="Previous featured item" aria-controls="featured-list"
          aria-disabled={range.first === 1} onClick={() => move(-1)}>
          <ArrowLeft size={22} aria-hidden />
        </button>
        <button type="button" aria-label="Next featured item" aria-controls="featured-list"
          aria-disabled={range.last >= range.total} onClick={() => move(1)}>
          <ArrowRight size={22} aria-hidden />
        </button>
      </div>
      <ul className={styles.track} id="featured-list" ref={track} aria-label="Featured work" tabIndex={0}
        onFocus={event => {
          // A sliver of the next card is visible, so native focus scrolling
          // can leave its stretched link and the focus outline mostly hidden.
          const card = event.target.closest("li");
          if (!card || !event.target.matches(":focus-visible")) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          const { left, right } = card.getBoundingClientRect();
          if (left < bounds.left - 1 || right > bounds.right + 1) {
            event.currentTarget.scrollBy({ left: left - bounds.left, behavior: "instant" });
          }
        }}
        onKeyDown={event => {
          if (event.target !== event.currentTarget || event.altKey || event.metaKey || event.ctrlKey) return;
          if (event.key === "Tab" && !event.shiftKey && range.first > 1) {
            // After using the arrows, enter the card in view instead of jumping back to the start.
            const link = event.currentTarget.children[range.first - 1]?.querySelector("a");
            if (link) {
              event.preventDefault();
              link.focus();
            }
          }
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            move(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}>
        {children}
      </ul>
    </section>
  );
}
