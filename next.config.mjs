// Initialize OpenNext Cloudflare for development
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
if (process.env.NODE_ENV === "development") {
  initOpenNextCloudflareForDev();
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep the repository's own instructions intact when starting next dev.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Keep this site's development scripts separate from other apps on localhost.
  deploymentId: process.env.NODE_ENV === "development" ? "jacobbarkin-dev" : undefined,
  // Let the dev tunnel load scripts and styles. Next ignores this in production.
  allowedDevOrigins: ["dev.jacobbarkin.com"],
  devIndicators: false,
  poweredByHeader: false,
  reactStrictMode: true,
  crossOrigin: "anonymous",
  async redirects() {
    // Retired bookmarks, article links, posters and cached social previews.
    const renamed = { "i2-checkout": "cafe-checkout", "kent-denver-emergency": "emergency" };
    return [
      { source: "/projects/archive", destination: "/my-work#archive", permanent: true },
      { source: "/my-work/archive", destination: "/my-work#archive", permanent: true },
      { source: "/projects/portfolio-website/train-projects.webp", destination: "/my-work/portfolio-website/train-work.webp", permanent: true },
      { source: "/images/social/projects/archive.jpg", destination: "/images/social/my-work.jpg", permanent: true },
      ...Object.entries(renamed).flatMap(([old, current]) => [
        { source: `/projects/${old}/:path*`, destination: `/my-work/${current}/:path*`, permanent: true },
        { source: `/images/social/projects/${old}.jpg`, destination: `/images/social/my-work/${current}.jpg`, permanent: true },
        ...["cards", "cards/mobile"].map(folder => ({
          source: `/projects/${folder}/${old}.webp`, destination: `/my-work/${folder}/${current}.webp`, permanent: true,
        })),
      ]),
      { source: "/projects/:path*", destination: "/my-work/:path*", permanent: true },
      { source: "/images/social/projects.jpg", destination: "/images/social/my-work.jpg", permanent: true },
      { source: "/images/social/projects/:path*", destination: "/images/social/my-work/:path*", permanent: true },
      {
        source: "/:slug(macos-apple-tv|raspberry-pi-homelab|macbook-pro-opencore|portfolio-website)",
        destination: "/my-work/archive/:slug",
        permanent: true,
      },
      // The first version of the site was plain HTML files.
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/projects.html", destination: "/my-work", permanent: true },
      { source: "/project-details.html", destination: "/my-work", permanent: true },
      { source: "/:page(about|contact|public-transportation).html", destination: "/:page", permanent: true },
      { source: "/:slug(macos-apple-tv|macbook-pro-opencore).html", destination: "/my-work/archive/:slug", permanent: true },
      { source: "/writing/public-transportation", destination: "/public-transportation", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/embed/credit.js",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=300, stale-while-revalidate=3600",
          },
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
        ],
      },
      {
        source: "/embed/credit.v3.js",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=300, stale-while-revalidate=3600",
          },
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
        ],
      },
      {
        source: "/embed/jb-logo.png",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com https://clerk.jacobbarkin.com https://challenges.cloudflare.com https://*.clerk.accounts.dev https://*.clerk.com; style-src 'self' 'unsafe-inline'; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https: https://img.clerk.com https://*.clerk.com; connect-src 'self' https://jacobbarkin.com https://api.github.com https://cloudflareinsights.com https://clerk-telemetry.com https://accounts.jacobbarkin.com https://clerk.jacobbarkin.com https://*.clerk.accounts.dev https://*.clerk.com; frame-src 'self' https://docs.google.com https://*.google.com https://1drv.ms https://*.onedrive.live.com https://*.office.com https://*.office365.com https://*.officeapps.live.com https://*.microsoftonline.com https://accounts.jacobbarkin.com https://clerk.jacobbarkin.com https://challenges.cloudflare.com https://*.clerk.accounts.dev https://*.clerk.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; manifest-src 'self'; worker-src 'self' blob:;".replace("script-src 'self'", process.env.NODE_ENV === "development" ? "script-src 'self' 'unsafe-eval'" : "script-src 'self'"),
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
  images: {
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    qualities: [75, 80, 85, 90, 95, 100],
    localPatterns: [
      { pathname: "/photos/**" },
      { pathname: "/writing/**" },
      { pathname: "/my-work/**" },
      {
        pathname: "/images/**",
      },
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.kentdenver.org",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "cdn.simpleicons.org",
      },
    ],
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? {
            // The server emits structured delivery outcomes and Web Vitals at info.
            exclude: ["error", "warn", "info"],
          }
        : false,
  },
};

export default nextConfig;
