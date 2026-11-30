import type { NextConfig } from "next";
import { wordpressUrlRedirects } from "./lib/package-paths";

const nextConfig: NextConfig = {
  // Match WordPress public URLs (e.g. /05-star-7-nights-umrah-package/)
  trailingSlash: true,
  serverExternalPackages: [
    "@neondatabase/serverless",
    "@prisma/adapter-neon",
    "@prisma/client",
  ],
  experimental: {
    // Namecheap Stellar Plus kills extra threads during `next build`.
    cpus: 1,
    workerThreads: false,
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
  images: {
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
      },
      {
        protocol: "https",
        hostname: "haramtravel.uk",
      },
      {
        protocol: "https",
        hostname: "www.haramtravel.uk",
      },
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
      {
        protocol: "https",
        hostname: "*.blob.vercel-storage.com",
      },
    ],
  },
  async headers() {
    const cspReportOnly = [
      "default-src 'self'",
      "base-uri 'self'",
      "frame-ancestors 'none'",
      "object-src 'none'",
      "img-src 'self' data: blob: https://i.ytimg.com https://img.youtube.com https://*.public.blob.vercel-storage.com https://*.blob.vercel-storage.com https://images.unsplash.com",
      "media-src 'self' https:",
      "font-src 'self' data:",
      "style-src 'self' 'unsafe-inline'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "connect-src 'self' https://*.public.blob.vercel-storage.com https://*.blob.vercel-storage.com https://www.youtube.com",
      "frame-src 'self' https://www.youtube.com https://youtube.com",
      "form-action 'self'",
    ].join("; ");

    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
          {
            // Enforcing CSP (same allowlist previously used in Report-Only).
            key: "Content-Security-Policy",
            value: cspReportOnly,
          },
        ],
      },
    ];
  },
  async redirects() {
    return wordpressUrlRedirects();
  },
};

export default nextConfig;
