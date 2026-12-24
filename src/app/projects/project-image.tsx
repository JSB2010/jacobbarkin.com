"use client";

import Image from "next/image";
import { Expand, ImageOff, X, ZoomIn, ZoomOut } from "lucide-react";
import { useId, useRef, useState } from "react";
import styles from "./project-image.module.css";

type Screenshot = {
  src: string;
  previewSrc?: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
};

function Unavailable({ alt }: { alt: string }) {
  return (
    <div className={styles.unavailable} role="img" aria-label={`Screenshot unavailable. ${alt}`}>
      <ImageOff size={24} aria-hidden />
      <span>Screenshot unavailable</span>
    </div>
  );
}

export function ProjectThumbnail({ slug, alt, lead }: { slug: string; alt: string; lead: boolean }) {
  const [failed, setFailed] = useState(false);
  return failed ? <Unavailable alt={alt} /> : (
    <picture>
      <source media="(max-width: 34rem)" srcSet={`/projects/cards/mobile/${slug}.webp`} />
      <Image src={`/projects/cards/${slug}.webp`} alt={alt} fill unoptimized
        loading={lead ? "eager" : "lazy"} fetchPriority={lead ? "high" : "auto"}
        onError={() => setFailed(true)} />
    </picture>
  );
}

export function ProjectImage({ src, previewSrc, alt, width, height, caption }: Screenshot) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const viewerId = useId();
  const isLead = /\/(cover|locations|multi)\.webp$/.test(src);
  const [zoomed, setZoomed] = useState(false);
  const [failed, setFailed] = useState(false);
  const [usePreview, setUsePreview] = useState(Boolean(previewSrc));
  const [fullSizeFailed, setFullSizeFailed] = useState(false);

  if (failed) return (
    <figure className={styles.figure}>
      <Unavailable alt={alt} />
      <figcaption>{caption}</figcaption>
    </figure>
  );

  return (
    <figure className={styles.figure}>
      <button
        type="button"
        className={styles.preview}
        aria-label={`Enlarge screenshot. ${alt}`}
        aria-haspopup="dialog"
        aria-controls={viewerId}
        {...{ commandfor: viewerId, command: "show-modal" }}
        onClick={event => {
          // Modern browsers can open the dialog even before React loads.
          if (!("commandForElement" in event.currentTarget)) dialog.current?.showModal();
        }}
      >
        <Image src={usePreview && previewSrc ? previewSrc : src} width={width} height={height} alt={alt} unoptimized
          onError={() => usePreview ? setUsePreview(false) : setFailed(true)}
          loading={isLead ? "eager" : "lazy"} fetchPriority={isLead ? "high" : "auto"} />
        <span><Expand size={18} aria-hidden /></span>
      </button>
      <figcaption>{caption}</figcaption>
      <dialog id={viewerId} ref={dialog} aria-labelledby={title} className={styles.viewer}
        onClose={() => setZoomed(false)}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className={styles.toolbar}>
          <p id={title}>{caption}</p>
          <button type="button" aria-label="Close screenshot"
            {...{ commandfor: viewerId, command: "close" }}
            onClick={event => {
              if (!("commandForElement" in event.currentTarget)) dialog.current?.close();
            }}>
            <X size={24} aria-hidden />
          </button>
          <button type="button" aria-label={zoomed ? "Fit screenshot" : "Zoom in"}
            onClick={() => setZoomed(!zoomed)}>
            {zoomed ? <ZoomOut size={23} aria-hidden /> : <ZoomIn size={23} aria-hidden />}
          </button>
        </div>
        <div key={String(zoomed)} className={zoomed ? styles.zoom : styles.fit}
          tabIndex={zoomed ? 0 : undefined} role="group" aria-label="Screenshot">
          <Image unoptimized src={fullSizeFailed && previewSrc ? previewSrc : src}
            width={width} height={height} alt={alt} onError={() => setFullSizeFailed(true)} />
        </div>
      </dialog>
    </figure>
  );
}
