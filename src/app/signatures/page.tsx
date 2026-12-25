import SignatureGallery from "./signature-gallery";
import { SITE_BASE_URL, signatures } from "./signatures-data";
import styles from "../utility.module.css";

export const metadata = { title: "Email signatures" };

export default function SignaturesPage() {
  return (
    <SignatureGallery signatures={signatures} siteBase={SITE_BASE_URL}>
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
    </SignatureGallery>
  );
}
