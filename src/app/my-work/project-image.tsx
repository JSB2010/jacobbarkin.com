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

type Thumbnail = {
  slug: string;
  alt: string;
  lead: boolean;
  size?: "featured" | "list" | "related";
};

export function ProjectThumbnail({ slug, alt, lead, size = "featured" }: Thumbnail) {
  const [failed, setFailed] = useState(false);
  return failed ? <Unavailable alt={alt} /> : (
    <picture>
      {size !== "featured" && (
        <source media={size === "related" ? "all" : "(max-width: 34rem)"}
          srcSet={`/my-work/cards/small/${slug}.webp`} />
      )}
      <source media={size === "list" ? "(max-width: 54rem)" : "(max-width: 34rem)"}
        srcSet={`/my-work/cards/mobile/${slug}.webp`} />
      <source sizes={size === "featured" ? "(max-width: 48rem) 90vw, 24rem" : "24rem"}
        srcSet={`/my-work/cards/small/${slug}.webp 320w, /my-work/cards/mobile/${slug}.webp 640w, /my-work/cards/${slug}.webp 896w`} />
      <Image src={`/my-work/cards/${slug}.webp`} alt={alt} width={896} height={560} unoptimized
        loading={lead ? "eager" : "lazy"} fetchPriority={lead ? "high" : "auto"}
        onError={() => setFailed(true)} />
    </picture>
  );
}

export function ProjectImage({ src, previewSrc, alt, width, height, caption }: Screenshot) {
  const dialog = useRef<HTMLDialogElement>(null);
  const toolbar = useRef<HTMLDivElement>(null);
  const title = useId();
  const viewerId = useId();
  const isLead = /\/(cover|locations|multi)\.webp$/.test(src);
  const [zoomed, setZoomed] = useState(false);
  const [failed, setFailed] = useState(false);
  const mobileSrc = width >= 960 ? src.replace("/my-work/", "/my-work/mobile/") : undefined;
  const previewWidth = height >= 2 * width ? 512 : 768;
  // Explicit widths avoid retaining detached picture elements on older Chromium builds.
  const sizes = previewWidth === 512 ? "(max-width: 54rem) 45vw, 21rem" : "(max-width: 54rem) 90vw, 52vw";
  const [usePreview, setUsePreview] = useState(Boolean(previewSrc || mobileSrc));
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
          // Wait for the native command to show the caption before resetting its scroll position.
          requestAnimationFrame(() => toolbar.current?.scrollTo(0, 0));
        }}
      >
        <picture>
          {usePreview && mobileSrc && <source media="(max-width: 34rem)" srcSet={mobileSrc} />}
          {usePreview && mobileSrc && !previewSrc && (
            <source sizes={sizes}
              srcSet={`${mobileSrc} ${previewWidth}w, ${src} ${width}w`} />
          )}
          <Image src={usePreview && previewSrc ? previewSrc : src} width={width} height={height} alt={alt} unoptimized
            onError={event => {
              const { currentSrc } = event.currentTarget;
              if (usePreview && (previewSrc || (mobileSrc && currentSrc.endsWith(mobileSrc)))) {
                setUsePreview(false);
              } else {
                setFailed(true);
              }
            }}
            loading={isLead ? "eager" : "lazy"} fetchPriority={isLead ? "high" : "auto"} />
        </picture>
        <span><Expand size={18} aria-hidden /></span>
      </button>
      <figcaption>{caption}</figcaption>
      <dialog id={viewerId} ref={dialog} aria-labelledby={title} className={styles.viewer}
        onClose={() => setZoomed(false)}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className={styles.toolbar} ref={toolbar}>
          <div className={styles.tools}>
            <button type="button" aria-label="Close screenshot"
              // React's autoFocus focuses at mount, before a client-navigated dialog is open.
              ref={button => { if (button) button.autofocus = true; }}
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
          <p id={title}>{caption}</p>
        </div>
        <div key={String(zoomed)} className={zoomed ? styles.zoom : styles.fit}
          tabIndex={zoomed ? 0 : undefined} role="group" aria-label="Screenshot">
          <Image unoptimized src={fullSizeFailed ? previewSrc ?? mobileSrc ?? src : src}
            width={width} height={height} alt={alt} onError={() => setFullSizeFailed(true)} />
        </div>
      </dialog>
    </figure>
  );
}
