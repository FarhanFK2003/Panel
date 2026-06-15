import type { NextConfig } from "next";

/**
 * Production tuning.
 *
 *  • `optimizePackageImports` — replaces `import { X } from 'lib'` with
 *    `import X from 'lib/.../X'` at build time, so we ship only the symbols
 *    actually used. `lucide-react` and `recharts` are already in Next's
 *    built-in allowlist; the additions below cover libraries that ship a
 *    barrel index re-exporting everything (the worst case for tree-shaking).
 *
 *  • `images` — even though the catalog covers are CSS-only today, the
 *    pattern is ready for the day real comic art lands: AVIF first, then
 *    WebP. Device sizes are tuned to the design's breakpoints to avoid
 *    generating sizes nothing requests.
 *
 *  • `headers()` — long-lived, immutable caching for built static assets
 *    (`_next/static/*` is already content-hashed by Next, so a year of
 *    immutability is safe). Anything served from `public/` gets a softer
 *    1-day cache so we can update without a redeploy.
 *
 *  • `productionBrowserSourceMaps: false` — default, but explicit. Source
 *    maps are downloaded with the page on every browser hit if they're on.
 *
 *  • `poweredByHeader: false` — removes the `X-Powered-By: Next.js` header.
 *    Tiny, but a server-fingerprint a security scan will flag.
 *
 *  • `reactStrictMode: true` — surfaces double-mount bugs in dev.
 *
 *  • `compress: true` — gzip on. Default, but explicit.
 */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  productionBrowserSourceMaps: false,

  experimental: {
    optimizePackageImports: [
      "radix-ui",
      "framer-motion",
      "@tanstack/react-query",
      "sonner",
      "cmdk",
    ],
  },

  images: {
    formats: ["image/avif", "image/webp"],
    /* Match the design's breakpoints — Tailwind's defaults are noisier than
       we need. Generating fewer sizes = fewer cold-cache hits. */
    deviceSizes: [640, 750, 828, 1080, 1200, 1600],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    /* Cache transformed images for a year at the edge. */
    minimumCacheTTL: 60 * 60 * 24 * 365,
  },

  async headers() {
    return [
      {
        /* `_next/static/*` is intentionally **not** in this list — Next
           already sets `Cache-Control: public, max-age=31536000, immutable`
           there and warns if you override it. */
        source: "/:asset(.*\\.(?:png|jpg|jpeg|svg|webp|avif|ico|woff2))",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        /* Security baselines — cheap, no behavior cost. */
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
