"use client";

import Image, { type StaticImageData } from "next/image";
import { ChevronLeft, ChevronRight, Expand, Maximize, Minus, Plus, X } from "lucide-react";
import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import styles from "./print-reader.module.css";

type PrintReaderProps = {
  title: string;
  issue: string;
  preview: StaticImageData;
  pages: { number: string; src: string }[];
};

const magnifications = [1, 1.5, 2, 3, 4, 6, 8];

export function PrintReader({ title, issue, preview, pages }: PrintReaderProps) {
  const name = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLButtonElement>(null);
  const center = useRef<{ x: number; y: number } | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [hasPreview, setHasPreview] = useState(true);
  const zoom = magnifications[step];

  // Keep the passage under the reader’s finger or in the center of the viewport.
  useLayoutEffect(() => {
    const view = viewport.current;
    const sheet = page.current;
    if (!view || !sheet) return;
    const anchor = center.current;
    view.scrollLeft = anchor ? sheet.offsetWidth * anchor.x - view.clientWidth / 2 : 0;
    view.scrollTop = anchor ? sheet.offsetHeight * anchor.y - view.clientHeight / 2 : 0;
    center.current = null;
  }, [active, step]);

  function changeZoom(next: number, x?: number, y?: number) {
    if (status !== "ready" || next === step || next < 0 || next >= magnifications.length) return;
    const view = viewport.current?.getBoundingClientRect();
    const sheet = page.current?.getBoundingClientRect();
    if (view && sheet && next > 0) {
      // The first press of + starts at the top of the first column.
      center.current = {
        x: ((x ?? (step ? view.left + view.width / 2 : sheet.left)) - sheet.left) / sheet.width,
        y: ((y ?? (step ? view.top + view.height / 2 : sheet.top)) - sheet.top) / sheet.height,
      };
    }
    setStep(next);
  }

  function goTo(index: number) {
    if (index < 0 || index >= pages.length) return;
    setStatus("loading");
    setActive(index);
    setStep(0);
  }

  function handleKey(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.ctrlKey || event.altKey || event.metaKey || active === null) return;
    const key = event.key;
    if (key === "+" || key === "=") changeZoom(step + 1);
    else if (key === "-") changeZoom(step - 1);
    else if (key === "0") changeZoom(0);
    else if (step === 0 && key === "ArrowRight") goTo(active + 1);
    else if (step === 0 && key === "ArrowLeft") goTo(active - 1);
    else if (step > 0 && key.startsWith("Arrow")) {
      const dx = key === "ArrowRight" ? 1 : key === "ArrowLeft" ? -1 : 0;
      const dy = key === "ArrowDown" ? 1 : key === "ArrowUp" ? -1 : 0;
      viewport.current?.scrollBy(dx * 70, dy * 70);
    } else return;
    event.preventDefault();
  }

  const current = pages[active ?? 0];
  return (
    <div className={styles.print}>
      <a
        className={styles.open}
        href={pages[0].src}
        aria-haspopup="dialog"
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.current?.showModal) return;
          event.preventDefault();
          goTo(0);
          dialog.current.showModal();
          close.current?.focus({ preventScroll: true });
        }}
      >
        {hasPreview && <Image src={preview} alt="" unoptimized loading="eager" onError={() => setHasPreview(false)} />}
        <span><Expand size={18} aria-hidden /> View print edition</span>
      </a>
      {pages.length > 1 && <noscript><a href={pages[1].src}>View page {pages[1].number}</a></noscript>}

      <dialog ref={dialog} className={styles.reader} aria-labelledby={name} aria-describedby={`${name}-help`} onKeyDown={handleKey}
        onClose={() => { setActive(null); setStep(0); }}>
        <p id={`${name}-help`} className="sr-only">
          Press plus or minus to zoom and zero to fit the page. Use the arrow keys to pan when zoomed.
          Press Escape to return to the article. The full article text follows the print link.
        </p>
        <div className={styles.bar}>
          <div className={styles.info}>
            <strong id={name}>{title}</strong>
            <span>{issue} · Page {current.number}</span>
          </div>
          {pages.length > 1 && (
            <div className={styles.controls}>
              <button type="button" aria-label="Previous page" aria-disabled={active === 0} onClick={() => goTo((active ?? 0) - 1)}>
                <ChevronLeft size={22} aria-hidden />
              </button>
              <span aria-live="polite">{(active ?? 0) + 1} of {pages.length}</span>
              <button type="button" aria-label="Next page" aria-disabled={active === pages.length - 1} onClick={() => goTo((active ?? 0) + 1)}>
                <ChevronRight size={22} aria-hidden />
              </button>
            </div>
          )}
          <div className={styles.controls}>
            <button type="button" aria-label="Zoom out" aria-keyshortcuts="-" aria-disabled={status !== "ready" || step === 0} onClick={() => changeZoom(step - 1)}>
              <Minus size={20} aria-hidden />
            </button>
            <span aria-live="polite">{zoom * 100}%</span>
            <button type="button" aria-label="Zoom in" aria-keyshortcuts="Shift+=" aria-disabled={status !== "ready" || step === magnifications.length - 1} onClick={() => changeZoom(step + 1)}>
              <Plus size={20} aria-hidden />
            </button>
            <button type="button" aria-label="Fit whole page" title="Fit whole page (0)" aria-keyshortcuts="0" aria-disabled={status !== "ready" || step === 0} onClick={() => changeZoom(0)}>
              <Maximize size={20} aria-hidden />
            </button>
          </div>
          <button type="button" ref={close} className={styles.close} aria-label="Close print edition" onClick={() => dialog.current?.close()}>
            <X size={25} aria-hidden />
          </button>
        </div>
        <div className={styles.viewport} ref={viewport}>
          {status === "loading" && active !== null && (
            <p className={styles.pending} role="status">Loading page {current.number}…</p>
          )}
          {status === "failed" && (
            <div className={styles.failure}>
              <p role="alert">Page {current.number} couldn’t load.</p>
              <button type="button" onClick={() => {
                close.current?.focus({ preventScroll: true });
                setStatus("loading");
              }}>Try again</button>
              <button type="button" onClick={() => {
                dialog.current?.close();
                document.getElementById("article-text")?.focus();
              }}>Read article text</button>
            </div>
          )}
          {active !== null && status !== "failed" && (
            <button
              ref={page} className={styles.sheet} type="button"
              aria-label={step ? "Reduce newspaper page" : "Enlarge newspaper page"}
              data-zoomed={step > 0}
              data-loading={status === "loading"}
              style={{ width: `min(${100 * zoom}cqw, ${(603 / 783) * 100 * zoom}cqh)` }}
              onClick={(event) => {
                if (step) changeZoom(0);
                else if (event.detail === 0) changeZoom(2);
                else changeZoom(event.currentTarget.offsetWidth < 500 ? 4 : 2, event.clientX, event.clientY);
              }}
            >
              <Image key={current.src} unoptimized src={current.src} alt={`${title}, page ${current.number}.`}
                width={1809} height={2349} loading="eager" draggable={false}
                onLoad={() => setStatus("ready")} onError={() => setStatus("failed")} />
            </button>
          )}
        </div>
      </dialog>
    </div>
  );
}
