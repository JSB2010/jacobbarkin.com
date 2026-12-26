import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ExternalLink } from "@/components/external-link";
import { pageMetadata } from "@/lib/page-metadata";
import styles from "./credits.module.css";

export const metadata = pageMetadata("Credits", "Photographs, artwork and source credits for Jacob Barkin’s site.", "/credits");

export default function Credits() {
  return (
    <article className={`wrap ${styles.credits}`}>
      <h1 className="display">Credits</h1>
      <p className="lead">
        The scenery is drawn in code, along with Hagen, me and everything we ride. RTD, Bustang, Boeing and Breckenridge have no connection to this site. The photos of me <Link href="/about#outside">skiing, biking and running</Link>,
        the one of <Link href="/about#hagen">Hagen</Link>, the mountain view on <Link href="/contact">Contact</Link>, and the YouthBiz gala and
        Colorado State Capitol photos on the{" "}
        <Link href="/advocacy">Advocacy page</Link> come from my photo library.
      </p>
      <section>
        <h2>Denver Union Station</h2>
        <p>
          The <ExternalLink href="https://www.loc.gov/item/2017885562/">train hall canopy</ExternalLink> on
          my <Link href="/public-transportation">transit paper</Link> was photographed
          by Carol M. Highsmith. It appears here in cropped form.
        </p>
        <p>
          Gates Frontiers Fund Colorado Collection within the Carol M. Highsmith Archive,
          Library of Congress, Prints and Photographs Division. LC-DIG-highsm-48932.{" "}
          <ExternalLink href="https://www.loc.gov/rr/print/res/482_high.html">Rights information</ExternalLink>.
        </p>
      </section>
      <section>
        <h2>In print</h2>
        <p>
          My articles first appeared in <i>The Sun Devils’ Advocate</i> at Kent Denver School.
          Andy Hinneh illustrated my <Link href="/writing/mr-jones">profile of Mr. Jones</Link> and
          Maddie Rockafellow illustrated <Link href="/writing/ai-and-kds">AI &amp; KDS</Link>.
          The original pages also include work by Kendall Anderson and Kent Denver
          Communications. Each article credits its contributors.
        </p>
      </section>
      <section>
        <h2>Research photographs</h2>
        <p>
          The photograph of <ExternalLink href="https://commons.wikimedia.org/wiki/File:Gaza_City.JPG">Gaza City</ExternalLink> is
          a view from December 2007 by OneArmedMan. Arthur Tress photographed
          the <ExternalLink href="https://commons.wikimedia.org/wiki/File:AT_THE_JOHN_F._KENNEDY_AIRPORT_-_NARA_-_547951.jpg">Pan Am
          airliner at JFK</ExternalLink> in May 1973 for the EPA’s DOCUMERICA project
          (U.S. National Archives, 547951). Both images are in the public domain.
        </p>
      </section>
      <Link href="/" className="text-link"><ArrowLeft size={18} aria-hidden /> Back home</Link>
    </article>
  );
}
