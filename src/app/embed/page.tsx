import { pageMetadata } from "@/lib/page-metadata";
import instructionsText from "./instructions";
import EmbedPageClient from "./EmbedPageClient";

export const metadata = pageMetadata(
  "Designer credit",
  "Preview and add a Designed by Jacob Barkin credit to a website using HTML, React or Vue.",
  "/embed",
);

export const dynamic = "force-static";

export default function EmbedPage() {
  return <EmbedPageClient instructionsText={instructionsText} />;
}
