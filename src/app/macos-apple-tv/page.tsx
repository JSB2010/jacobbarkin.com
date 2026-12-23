import { Tv } from "lucide-react";
import { ArchiveArticle } from "@/components/archive/archive-article";
import { pageMetadata } from "@/lib/page-metadata";

const title = "Mac OS X on an Apple TV";

export const metadata = pageMetadata(
  title,
  "An early hardware experiment with a first-generation Apple TV and the desktop version of Mac OS X Leopard.",
  "/macos-apple-tv",
);

export default function AppleTVPage() {
  return (
    <ArchiveArticle
      title={title}
      icon={Tv}
      lead="The first Apple TV came with a version of Mac OS X made for watching movies and listening to music. Could I get it to load the Mac desktop instead?"
      resources={[
        { label: "Installing Leopard on Apple TV at TinkerDifferent", href: "https://tinkerdifferent.com/threads/installing-mac-os-x-leopard-on-the-apple-tv-1st-generation.733/" },
        { label: "The original Apple TV on Low End Mac", href: "https://lowendmac.com/2018/appletv-1st-generation-apples-improper-abandonment-and-what-to-do/" },
      ]}
    >
      <h2>Starting up</h2>
      <p>
        I used a first-generation Apple TV from 2007. It had an Intel
        processor and a hard drive, but the way it started up was different
        from a Mac. I put together a USB drive with the tools I needed to
        change the startup process and install Mac OS X Leopard.
      </p>
      <h2>Working with 256&nbsp;MB of memory</h2>
      <p>
        Getting the desktop on the screen took some work. I needed a driver
        for the Apple TV’s graphics chip, and the computer had very little
        memory to spare. I turned off background services I didn’t need and
        replaced the hard drive with a larger one.
      </p>
      <p>
        In the end, the same little box that had opened to a menu of movies
        and music could start up in Mac OS X 10.5.8.
      </p>
    </ArchiveArticle>
  );
}
