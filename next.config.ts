import type { NextConfig } from "next";

const storage = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL)
  : null;
const privateHeaders = [
  { key: "X-Robots-Tag", value: "noindex, nofollow, nosnippet, noimageindex" },
  {
    key: "Cache-Control",
    value: "private, no-store, max-age=0, must-revalidate",
  },
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Content-Security-Policy",
    value: "base-uri 'none'; object-src 'none'; frame-ancestors 'none'",
  },
];
const nextConfig: NextConfig = {
  ...(process.env.VERCEL ? {} : { output: "standalone" as const }),
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: ".+\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Content-Security-Policy",
            value: "base-uri 'self'; object-src 'none'; frame-ancestors 'self'",
          },
        ],
      },
      {
        source:
          "/:area(admin|console|dashboard|guest|login|signup|forgot-password|auth|unsubscribe|verify|api)/:path*",
        headers: privateHeaders,
      },
      ...[
        process.env.NEXT_PUBLIC_ADMIN_HOST ||
          "console.futureflipmultimedia.com",
        process.env.NEXT_PUBLIC_ACCOUNT_HOST ||
          "account.futureflipmultimedia.com",
      ].map((host) => ({
        source: "/:path*",
        has: [{ type: "host" as const, value: host.replaceAll(".", "[.]") }],
        headers: privateHeaders,
      })),
    ];
  },
  allowedDevOrigins: ["127.0.0.1"],
  // Avoid restoring stale module resolutions across Windows bind-mount restarts.
  experimental: {
    serverActions: { bodySizeLimit: "4300kb" },
    turbopackFileSystemCacheForDev: process.env.FUTUREFLIP_DOCKER !== "1",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [
      ...(storage
        ? [
            {
              protocol:
                storage.protocol === "http:"
                  ? ("http" as const)
                  : ("https" as const),
              hostname: storage.hostname,
              port: storage.port,
              pathname: "/storage/v1/object/public/**",
            },
          ]
        : []),
      {
        protocol: "https",
        hostname: "i.ytimg.com",
        pathname: "/vi/**",
      },
    ],
  },
};

export default nextConfig;
