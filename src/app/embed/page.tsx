import instructionsText from "./instructions";
import EmbedPageClient from "./EmbedPageClient";

export const metadata = { title: "Designer credit" };

export default function EmbedPage() {
  return <EmbedPageClient instructionsText={instructionsText} />;
}
