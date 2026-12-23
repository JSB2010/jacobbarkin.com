import { Mail } from "lucide-react";
import { pageMetadata } from "@/lib/page-metadata";
import SignatureGallery from "./signature-gallery";
import { SITE_BASE_URL, signatures } from "./signatures-data";
import styles from "../utility.module.css";

export const metadata = {
  ...pageMetadata(
    "Email signatures",
    "Preview Jacob Barkin’s email signatures and copy their HTML or direct links.",
    "/signatures",
  ),
  robots: { index: false, follow: false },
};

export default function SignaturesPage() {
  return (
    <div className={`wrap ${styles.page}`}>
      <header>
        <p className="eyebrow"><Mail size={20} aria-hidden /> Email tools</p>
        <h1 className="display">Email signatures</h1>
        <p className="lead">
          Choose a signature and copy its HTML. If your email app uses a visual editor,
          open the raw HTML and copy the rendered signature instead.
        </p>
        <a className="text-link mt-3" href="#setup">How to add a signature</a>
      </header>

      <SignatureGallery signatures={signatures} siteBase={SITE_BASE_URL} />

      <section id="setup" className={styles.section}>
        <h2>How to add a signature</h2>
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <h3>Gmail</h3>
            <ol className="list-decimal space-y-1 pl-5">
              <li>Open Settings → See all settings → General → Signature.</li>
              <li>Choose Create new or edit an existing signature.</li>
              <li>Paste the rendered signature and save changes.</li>
            </ol>
          </div>
          <div>
            <h3>Apple Mail</h3>
            <ol className="list-decimal space-y-1 pl-5">
              <li>Go to Mail → Settings → Signatures and choose the account.</li>
              <li>Click +, name the signature and paste it into the editor.</li>
              <li>Close the window to save.</li>
            </ol>
          </div>
          <div>
            <h3>Outlook</h3>
            <ol className="list-decimal space-y-1 pl-5">
              <li>Use File → Options → Mail → Signatures on desktop or Settings → Mail → Compose and reply on the web.</li>
              <li>Create a signature and paste it into the editor.</li>
              <li>Set your defaults for messages and replies, then save.</li>
            </ol>
          </div>
        </div>
        <p className="mt-6">Send yourself a test email. If logos are missing, check whether your mail app allows remote images.</p>
      </section>
    </div>
  );
}
