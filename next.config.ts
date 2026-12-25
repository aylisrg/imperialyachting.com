import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
let supabaseHostname = "";
try {
  if (supabaseUrl) supabaseHostname = new URL(supabaseUrl).hostname;
} catch {
  // Supabase URL not configured
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  // Ensure the private (non-public) document PDFs are bundled with the
  // serverless function that streams them after password authentication.
  outputFileTracingIncludes: {
    "/api/documents/file/[slug]": ["./private/documents/**"],
    // Sale materials shipped with the site (e.g. spec sheets), streamed only
    // through signed links issued after the email gate.
    "/api/sales/file": ["./private/sales/**"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      // YouTube video thumbnails (i.ytimg.com)
      {
        protocol: "https",
        hostname: "i.ytimg.com",
        pathname: "/vi/**",
      },
      // YouTube channel/user avatars (yt3.ggpht.com)
      {
        protocol: "https",
        hostname: "yt3.ggpht.com",
      },
      // Instagram CDN images (Basic Display API serves from these domains)
      {
        protocol: "https",
        hostname: "*.cdninstagram.com",
      },
      {
        protocol: "https",
        hostname: "*.instagram.com",
      },
      // Instagram may serve images via Facebook CDN
      {
        protocol: "https",
        hostname: "*.fbcdn.net",
      },
      ...(supabaseHostname
        ? [
            {
              protocol: "https" as const,
              hostname: supabaseHostname,
              pathname: "/storage/v1/object/public/**",
            },
          ]
        : []),
    ],
  },
  rewrites: async () => [
    // Dolce Wake landing (IY-3319): a static page in public/.
    { source: "/dolce-wake", destination: "/dolce-wake.html" },
    // SPIS (IY-2251): pages are served without the trailing slash (the site strips it),
    // all paths inside the pages are absolute /SPIS/… Route matching is case-insensitive, so /spis works too.
    { source: "/SPIS", destination: "/SPIS/index.html" },
    { source: "/SPIS/:page(ai-office|booking|imperial)", destination: "/SPIS/:page/index.html" },
    // Owner cabinets (IY-2750): served by Logbook, shown on this domain. The site strips the
    // trailing slash, so the cabinet root goes straight to its index.html; everything else
    // (login, Telegram, docs, chat window) is passed through as is. Session cookie is host-only.
    { source: "/owner/:yahta(maybach|van-dutch|monte-carlo-60-isc-dubai)", destination: "https://logbook.sazanoff.ru/owner/:yahta/index.html" },
    { source: "/owner/:path*", destination: "https://logbook.sazanoff.ru/owner/:path*" },
    // Issue and revoke of the owner's AI (MCP) key from the cabinet page (IY-2831).
    { source: "/api/mcp/:action(klyuch|otozvat)", destination: "https://logbook.sazanoff.ru/api/mcp/:action" },
    // IndexNow key verification file, expected at https://<host>/<key>.txt.
    // The key itself is at least 8 hex chars, so this never matches short
    // static files like /robots.txt or /llms.txt.
    {
      source: "/:key(\\w{8,64}).txt",
      destination: "/api/indexnow/key/:key",
    },
  ],
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-DNS-Prefetch-Control", value: "on" },
        // HTTPS only for this host (IY-3000): no includeSubDomains, no preload.
        { key: "Strict-Transport-Security", value: "max-age=31536000" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        {
          key: "Permissions-Policy",
          value: "camera=(), microphone=(), geolocation=(self)",
        },
      ],
    },
    {
      source: "/media/:path*",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=31536000, immutable",
        },
      ],
    },
    {
      source: "/images/:path*",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=31536000, immutable",
        },
      ],
    },
    {
      source: "/logo.png",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=31536000, immutable",
        },
      ],
    },
    {
      source: "/og-image.jpg",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=604800, stale-while-revalidate=86400",
        },
      ],
    },
  ],
};

export default nextConfig;
