import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/constants";

const DISALLOW = ["/api/", "/admin/", "/documents", "/booking/"];

const ALLOWED_BOTS = [
  "Googlebot",
  "Googlebot-Image",
  "Bingbot",
  "msnbot",
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "anthropic-ai",
  "Google-Extended",
  "Applebot",
  "Applebot-Extended",
  "meta-externalagent",
  "Amazonbot",
  "cohere-ai",
  "YouBot",
  "DuckAssistBot",
];

// A bot with its own group ignores the "*" group, so search bots get DISALLOW too.
const SEARCH_BOTS = ["Googlebot", "Googlebot-Image", "Bingbot", "msnbot"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: DISALLOW,
      },
      ...ALLOWED_BOTS.map((userAgent) => ({
        userAgent,
        allow: "/",
        ...(SEARCH_BOTS.includes(userAgent) && { disallow: DISALLOW }),
      })),
    ],
    sitemap: `${SITE_CONFIG.url}/sitemap.xml`,
    host: SITE_CONFIG.url,
  };
}
