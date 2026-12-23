import Image from "next/image";
import Link from "next/link";
import styles from "./navigation.module.css";

export default function Wordmark() {
  return (
    <Link href="/" prefetch={false} className={styles.brand} aria-label="Jacob Barkin, home">
      <Image src="/photos/jsb.webp" width={44} height={44} unoptimized loading="eager" alt="" />
      <span className="gradient-text">Jacob Barkin</span>
    </Link>
  );
}
