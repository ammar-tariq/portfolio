import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  transpilePackages: ["three"],
  serverExternalPackages: [
    "mongoose",
    "geoip-lite",
    "cloudinary",
    "google-play-scraper",
    "nodemailer",
    "googleapis",
    "firebase-admin",
    "pdf-lib",
    "playwright",
  ],
  // File tracing misses files playwright-core reads at load time, such as browsers.json. Without
  // them every admin action fails, because they share a module with the résumé PDF code.
  outputFileTracingIncludes: {
    "/*": ["./node_modules/playwright-core/**/*"],
  },
  devIndicators: false,
  async redirects() {
    return [
      ["/portfolio", "/work"],
      ["/work/icatm-inventory-cataloging", "/work/icatm"],
      ["/skills", "/engineering#skills"],
      ["/experience", "/engineering#experience"],
      ["/architecture", "/engineering#architecture"],
      ["/open-source", "/engineering#open-source"],
      ["/ai", "/services#ai"],
      ["/identity", "/about"],
      ["/philosophy", "/about#approach"],
    ].map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
        ],
      },
      {
        // Keep build files out of search, but leave /_next/image indexable so app
        // screenshots can appear in Google Images.
        source: "/_next/static/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/logo-at.png",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/favicon.ico",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "**.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "**.mzstatic.com",
      },
    ],
  },
};

export default nextConfig;
