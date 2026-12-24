import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { pageMetadata } from "@/lib/page-metadata";
import styles from "../../utility.module.css";
import EmbedDebugClient from "./EmbedDebugClient";

export const metadata = {
  ...pageMetadata(
    "Embed checker",
    "Check a designer credit snippet for common configuration mistakes.",
    "/embed/debug",
  ),
  robots: { index: false },
};

export default function EmbedDebugPage() {
  return (
    <div className={`wrap ${styles.page}`}>
      <header>
        <Link className="text-link" href="/embed"><ArrowLeft size={18} aria-hidden /> Designer credit</Link>
        <h1 className="display">Embed checker</h1>
        <p className="lead">Paste the code you plan to use. The checks run as you type without loading the target page.</p>
      </header>
      <EmbedDebugClient />
    </div>
  );
}
