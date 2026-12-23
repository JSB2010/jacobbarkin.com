import Image from "next/image";
import { ArrowUpRight, Mail } from "lucide-react";

import { ContactFormCloudflare } from "@/components/contact/contact-form-cloudflare";
import { pageMetadata } from "@/lib/page-metadata";
import styles from "./contact.module.css";

export const dynamic = "force-static";
export const revalidate = false;

export const metadata = pageMetadata(
  "Contact",
  "Get in touch with Jacob Barkin to share an idea, ask about his work or suggest something to build together.",
  "/contact",
);

const profiles = [
  { title: "LinkedIn", href: "https://www.linkedin.com/in/jacobbarkin" },
  { title: "GitHub", href: "https://github.com/JSB2010" },
];

export default function ContactPage() {
  return (
    <div className={styles.page}>
      <div className={`wrap ${styles.content}`}>
        <div className={styles.intro}>
          <p className="eyebrow flex items-center gap-2.5">
            <Mail size={22} aria-hidden /> Contact
          </p>
          <h1 className="display">Get in touch</h1>
          <p className="lead">
            If we just met or you have an idea I could help with, I’d love to hear from you.
          </p>
          <div className={styles.profiles}>
            <p>Other ways to reach me</p>
            <div className={styles.links}>
              {profiles.map(({ title, href }) => (
                <a key={title} className="text-link" href={href} target="_blank" rel="noopener noreferrer">
                  {title} <ArrowUpRight size={20} aria-hidden />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ))}
              <a className="text-link" href="mailto:jacobsamuelbarkin@gmail.com">
                Email <ArrowUpRight size={20} aria-hidden />
              </a>
            </div>
          </div>
        </div>
        <ContactFormCloudflare />
      </div>
      <div className={styles.landscape}>
        <picture>
          <source media="(max-width: 60rem)" srcSet="/photos/display/hike.webp" />
          <Image src="/photos/hike.webp" alt="Low clouds over snow-dusted peaks and forest in Colorado." fill unoptimized />
        </picture>
      </div>
    </div>
  );
}
