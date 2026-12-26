import { archiveMetadata } from "../archive";
import { ArchiveArticle } from "../archive-article";

export const metadata = archiveMetadata("macbook-pro-opencore");

export default function MacBookPage() {
  return (
    <ArchiveArticle
      slug="macbook-pro-opencore"
      lead="I wanted to test software on different versions of macOS. Could I switch from one version to another just by restarting my laptop?"
      resources={[
        { label: "MacBook Pro models supported by OpenCore Legacy Patcher", href: "https://dortania.github.io/OpenCore-Legacy-Patcher/MODELS.html#macbook-pro" },
        { label: "MacRumors forums", href: "https://forums.macrumors.com/forums/macbook-pro.90/" },
      ]}
    >
      <h2>One drive, several starting points</h2>
      <p>
        I upgraded my 2010 MacBook Pro to 8&nbsp;GB of memory and a 1&nbsp;TB solid-state
        drive. I divided the drive into partitions so each version of macOS had
        its own space. The older versions, including Mac OS X Lion, could boot
        on their own.
      </p>
      <h2>Getting past High Sierra</h2>
      <p>
        High Sierra was the last release Apple supported on that laptop.
        For Mojave and later versions, I used OpenCore, a program that runs
        before the operating system starts.
      </p>
      <p>
        The tricky part was getting the newer releases to work with the old
        graphics hardware. I had to adjust the drivers for the MacBook’s
        NVIDIA GeForce 320M. Once I had the startup menu working, I could
        choose between releases as far apart as Lion and Monterey.
      </p>
    </ArchiveArticle>
  );
}
