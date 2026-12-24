import { describe, it, expect } from "vitest";
import robots from "@/app/robots";
import { SITE_CONFIG } from "@/lib/constants";

describe("robots", () => {
  const result = robots();

  it("includes a wildcard rule allowing / and disallowing sensitive paths", () => {
    const wildcard = Array.isArray(result.rules)
      ? result.rules.find((r) => r.userAgent === "*")
      : result.rules;

    expect(wildcard).toBeDefined();
    expect(wildcard?.allow).toBe("/");
    expect(wildcard?.disallow).toEqual(
      expect.arrayContaining(["/api/", "/admin/", "/booking/"])
    );
  });

  it("does not disallow /ai, /documents or /.well-known/", () => {
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules];
    for (const rule of rules) {
      const disallow = Array.isArray(rule.disallow)
        ? rule.disallow
        : rule.disallow
          ? [rule.disallow]
          : [];
      expect(disallow).not.toContain("/ai");
      expect(disallow).not.toContain("/documents");
      expect(disallow).not.toContain("/.well-known/");
    }
  });

  it("explicitly allows key AI and search crawlers", () => {
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules];
    const agents = rules.map((r) =>
      Array.isArray(r.userAgent) ? r.userAgent.join(",") : r.userAgent
    );

    for (const bot of [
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
    ]) {
      expect(agents).toContain(bot);
    }
  });

  it("repeats the closed paths in each search bot's own group (IY-3354)", () => {
    // A bot with its own group ignores the "*" group, so the rules must be repeated there.
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules];
    for (const bot of ["Googlebot", "Googlebot-Image", "Bingbot", "msnbot"]) {
      const rule = rules.find((r) => r.userAgent === bot);
      expect(rule?.allow).toBe("/");
      expect(rule?.disallow).toEqual(["/api/", "/admin/", "/booking/"]);
    }
    for (const rule of rules.filter((r) => r.userAgent === "GPTBot")) {
      expect(rule.disallow).toBeUndefined();
    }
  });

  it("sets sitemap and host from SITE_CONFIG", () => {
    expect(result.sitemap).toBe(`${SITE_CONFIG.url}/sitemap.xml`);
    expect(result.host).toBe(SITE_CONFIG.url);
  });
});
