import Link from "next/link";
import { ArrowUp } from "lucide-react";
import Wordmark from "./wordmark";
import styles from "./navigation.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.bottom}`}>
        <Wordmark />
        <nav aria-label="Footer">
          <Link href="/contact">Contact</Link>
          <Link href="/credits">Credits</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/admin/dashboard" prefetch={false} rel="nofollow">Admin</Link>
          <a href="#top" aria-label="Back to top"><ArrowUp size={19} aria-hidden /></a>
        </nav>
      </div>
    </footer>
  );
}
