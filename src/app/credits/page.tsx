import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { pageMetadata } from "@/lib/page-metadata";
import styles from "./credits.module.css";

export const metadata = pageMetadata("Credits", "Photographs, artwork and source credits for Jacob Barkin’s site.", "/credits");

export default function Credits() {
  return (
    <article className={`wrap ${styles.credits}`}>
      <h1 className="display">Credits</h1>
      <p className="lead">
        The RTD train on the homepage and the snow at Breckenridge come from my photo library.
        So do the skiing, biking and running photos on <Link href="/about#outside">About</Link>,
        the mountain view on <Link href="/contact">Contact</Link>, and the YouthBiz gala and
        Colorado State Capitol photos on the{" "}
        <Link href="/advocacy">Advocacy page</Link>.
      </p>
      <section>
        <h2>Denver Union Station</h2>
        <p>
          The <a href="https://commons.wikimedia.org/wiki/File:Denver_union_station.jpg">daylight
          photograph</a> on the homepage is a public domain image by Darkshark0159,
          taken in 2006.
        </p>
        <p>
          The <a href="https://www.loc.gov/item/2017885046/">station at dusk</a> on the homepage
          and the <a href="https://www.loc.gov/item/2017885562/">train hall canopy</a> on
          my <Link href="/public-transportation">transit paper</Link> were photographed
          by Carol M. Highsmith. Both appear here in cropped form.
        </p>
        <p>
          Gates Frontiers Fund Colorado Collection within the Carol M. Highsmith Archive,
          Library of Congress, Prints and Photographs Division. LC-DIG-highsm-48416
          and LC-DIG-highsm-48932. <a href="https://www.loc.gov/rr/print/res/482_high.html">Rights information</a>.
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
          The photograph of <a href="https://commons.wikimedia.org/wiki/File:Gaza_City.JPG">Gaza City</a> is
          a view from December 2007 by OneArmedMan. Arthur Tress photographed
          the <a href="https://commons.wikimedia.org/wiki/File:AT_THE_JOHN_F._KENNEDY_AIRPORT_-_NARA_-_547951.jpg">Pan Am
          airliner at JFK</a> in May 1973 for the EPA’s DOCUMERICA project
          (U.S. National Archives, 547951). Both images are in the public domain.
        </p>
      </section>
      <Link href="/" className="text-link"><ArrowLeft size={18} aria-hidden /> Back home</Link>
    </article>
  );
}
