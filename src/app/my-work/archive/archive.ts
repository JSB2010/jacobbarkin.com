import { archiveSlugs } from "../collections";
import { workMetadata } from "@/lib/page-metadata";

const details = {
  "eli-barkin": {
    preview: "thanks",
    title: "Eli Barkin’s Be Mitzvah",
    description: "I built my first RSVP site for my brother’s celebration at Coors Field.",
    website: "https://elibarkin.com/",
    websiteLabel: "Visit Eli’s site",
    search: { title: "An RSVP website for my brother Eli’s Be Mitzvah" },
  },
  "portfolio-website": {
    preview: "cover",
    title: "Three versions of jacobbarkin.com",
    description: "How my portfolio grew from a few pages of HTML into a ride on a train.",
    search: {
      title: "Three versions of jacobbarkin.com",
      description: "How jacobbarkin.com went from a few pages of HTML to Next.js to an animated train line, with screenshots of every version from its Git history.",
    },
  },
  "macos-apple-tv": {
    title: "Mac OS X on an Apple TV",
    description: "I turned a 2007 Apple TV into a desktop Mac with 256 MB of memory.",
    search: {
      title: "Mac OS X on a first-generation Apple TV",
      description: "How I got the desktop version of Mac OS X Leopard running on a 2007 Apple TV with an Intel processor and 256 MB of memory.",
    },
  },
  "raspberry-pi-homelab": {
    title: "A Raspberry Pi home server",
    description: "I set up a Pi 5 to stream my music and movies away from home.",
    search: {
      title: "Raspberry Pi 5 home server with Docker",
      description: "How I ran Navidrome, Jellyfin and Uptime Kuma on a Raspberry Pi 5 with Docker Compose, and reached them away from home with Tailscale and Cloudflare Tunnel.",
    },
  },
  "macbook-pro-opencore": {
    title: "One MacBook, a decade of macOS",
    description: "I used OpenCore to run everything from Lion to Monterey on a 2010 MacBook Pro.",
    search: { title: "OpenCore on a 2010 MacBook Pro" },
  },
} as const;

export const archive = archiveSlugs.map(slug => ({ slug, ...details[slug] }));

export type ArchiveSlug = (typeof archive)[number]["slug"];

export function archiveMetadata(slug: ArchiveSlug) {
  return workMetadata(`/my-work/archive/${slug}`, archive.find(item => item.slug === slug)!);
}
