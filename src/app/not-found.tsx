import Link from "next/link";
import { ArrowRight, House, MapPinOff } from "lucide-react";

import styles from "./not-found.module.css";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <div className={`wrap ${styles.page}`}>
      <p className="eyebrow flex items-center gap-2.5"><MapPinOff size={21} aria-hidden /> Error 404</p>
      <h1 className="display">Page not found</h1>
      <p className="lead">The page you’re looking for has moved or doesn’t exist.</p>
      <div className={styles.actions}>
        <Link className="cta" href="/"><House size={20} aria-hidden /> Back to home</Link>
        <Link className="text-link" href="/contact">
          Report a broken link <ArrowRight size={20} aria-hidden />
        </Link>
      </div>
    </div>
  );
}
