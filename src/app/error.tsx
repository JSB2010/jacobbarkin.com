"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import styles from "./not-found.module.css";

export default function PageError({ reset }: { reset: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, []);

  return (
    <div className={`wrap ${styles.page}`}>
      <h1 className="display" ref={heading} tabIndex={-1}>This page couldn’t load</h1>
      <p className="lead">Check your connection and try again. If the problem continues, reload the page.</p>
      <div className={styles.actions}>
        <button type="button" className="cta" onClick={reset}>Try again</button>
        <Link className="text-link" href="/">Back to home</Link>
      </div>
    </div>
  );
}
