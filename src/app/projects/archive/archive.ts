import { Laptop, PanelsTopLeft, Server, Tv } from "lucide-react";
import { pageMetadata, type SearchText } from "@/lib/page-metadata";

export const archive = [
  {
    slug: "macos-apple-tv",
    icon: Tv,
    title: "Mac OS X on an Apple TV",
    description: "An early hardware experiment with a first-generation Apple TV and the desktop version of Mac OS X Leopard.",
    search: {
      title: "Mac OS X on a first-generation Apple TV",
      description: "How I got the desktop version of Mac OS X Leopard running on a 2007 Apple TV with an Intel processor and 256 MB of memory.",
    },
  },
  {
    slug: "raspberry-pi-homelab",
    icon: Server,
    title: "A Raspberry Pi home server",
    description: "How I used a Raspberry Pi 5 and Docker to host my music and video libraries and keep them available away from home.",
    search: {
      title: "Raspberry Pi 5 home server with Docker",
      description: "How I ran Navidrome, Jellyfin and Uptime Kuma on a Raspberry Pi 5 with Docker Compose, and reached them away from home with Tailscale and Cloudflare Tunnel.",
    },
  },
  {
    slug: "macbook-pro-opencore",
    icon: Laptop,
    title: "One MacBook, a decade of macOS",
    description: "How I used OpenCore to run several versions of macOS on my 2010 MacBook Pro, from Lion to Monterey.",
    search: { title: "OpenCore on a 2010 MacBook Pro" },
  },
  {
    slug: "portfolio-website",
    icon: PanelsTopLeft,
    title: "Three versions of this site",
    description: "How this site went from a few pages of HTML to Next.js to a train line, what stayed the same and how my design changed.",
    search: {
      title: "Redesigning my portfolio website, twice",
      description: "How jacobbarkin.com went from a few pages of HTML to Next.js to an animated train line, with screenshots of every version from its Git history.",
    },
  },
] as const;

export type ArchiveSlug = (typeof archive)[number]["slug"];

export function archiveMetadata(slug: ArchiveSlug) {
  const { title, description, search }: { title: string; description: string; search?: SearchText } =
    archive.find((item) => item.slug === slug)!;
  return pageMetadata(search?.title ?? title, search?.description ?? description, `/projects/archive/${slug}`);
}
