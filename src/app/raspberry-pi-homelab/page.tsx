import { Server } from "lucide-react";
import { ArchiveArticle } from "@/components/archive/archive-article";
import { pageMetadata } from "@/lib/page-metadata";

const title = "A Raspberry Pi home server";

export const metadata = pageMetadata(
  title,
  "How I used a Raspberry Pi 5 and Docker to host my music and video libraries and keep them available away from home.",
  "/raspberry-pi-homelab",
);

export default function RaspberryPiPage() {
  return (
    <ArchiveArticle
      title={title}
      icon={Server}
      lead="I wanted to stream music from my own collection while I was away from home. How much else could I run on the same little computer?"
      resources={[
        { label: "Docker documentation", href: "https://docs.docker.com/" },
        { label: "Cloudflare Tunnel guide", href: "https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/" },
      ]}
    >
      <h2>What ran on the Pi</h2>
      <p>
        I started with a Raspberry Pi 5, 8&nbsp;GB of memory and a 256&nbsp;GB
        solid-state drive. I ran Navidrome for music, Jellyfin for video
        and Uptime Kuma to check whether the other services were running.
      </p>
      <p>
        I used Docker Compose to give each service its own container. That
        meant I could replace the software in one container without touching
        the others. I kept the files I wanted to save in separate volumes on
        the drive and set up automatic backups.
      </p>
      <h2>Connecting from outside the house</h2>
      <p>
        Some services were just for my own devices. I used Tailscale to
        connect those devices to the Pi over a private network. For the
        services I wanted to make available on the web, I used Cloudflare
        Tunnel so I didn’t have to open ports on my home router.
      </p>
    </ArchiveArticle>
  );
}
