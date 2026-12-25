import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { SiteJsonLd } from "@/components/json-ld";
import SiteVitals from "@/components/site-vitals";
import { NextStop } from "@/components/ride/next-stop";
import { Page, Stage } from "@/components/ride/stage";
import { siteDescription, siteUrl } from "@/lib/page-metadata";

export { viewport } from "./viewport";

const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Jacob Barkin", template: "%s | Jacob Barkin" },
  description: siteDescription,
  authors: [{ name: "Jacob Barkin", url: siteUrl }],
  creator: "Jacob Barkin",
  applicationName: "Jacob Barkin",
  manifest: "/manifest.webmanifest",
  // Share the manifest's exact URL so the browser can reuse the same PNG.
  icons: { icon: { url: "/icon.png", sizes: "512x512", type: "image/png" }, apple: "/apple-icon.png" },
  // Let search engines quote the pages and show full-size images.
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body id="top" className={`${inter.variable} antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem storageKey="jacob-barkin-theme">
          <a className="skip" href="#main">Skip to content</a>
          <Header />
          <main id="main" tabIndex={-1}>
            <Stage />
            <Page>{children}</Page>
          </main>
          <NextStop />
          <Footer />
          <SiteJsonLd />
          <SiteVitals />
        </ThemeProvider>
      </body>
    </html>
  );
}
