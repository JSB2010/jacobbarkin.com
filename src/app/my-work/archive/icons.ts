import { CalendarHeart, Laptop, PanelsTopLeft, Server, Tv } from "lucide-react";
import type { ArchiveSlug } from "./archive";

export const archiveIcons: Record<ArchiveSlug, typeof Laptop> = {
  "eli-barkin": CalendarHeart,
  "macos-apple-tv": Tv,
  "raspberry-pi-homelab": Server,
  "macbook-pro-opencore": Laptop,
  "portfolio-website": PanelsTopLeft,
};
