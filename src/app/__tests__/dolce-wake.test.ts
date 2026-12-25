// IY-3319: лендинг Dolce Wake — статичная страница в public/.
import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import nextConfig from "../../../next.config";
import { SITE_CONFIG } from "@/lib/constants";

const PUBLIC = path.resolve(__dirname, "../../../public");
const PAGE = path.join(PUBLIC, "dolce-wake.html");
const MEDIA = "/media/dolce-wake/";
const URL = `${SITE_CONFIG.url}/dolce-wake.html`;

const html = () => readFileSync(PAGE, "utf8");
const dom = () => new DOMParser().parseFromString(html(), "text/html");

// всё, что видит человек или поисковик: текст, подписи картинок, мета-описания
function visibleText(): string {
  const doc = dom();
  doc.querySelectorAll("script, style, noscript").forEach((n) => n.remove());
  const attrs = [...doc.querySelectorAll("[alt], [aria-label], meta[content]")].map((n) =>
    ["alt", "aria-label", "content"].map((a) => n.getAttribute(a) ?? "").join(" ")
  );
  return [doc.title, doc.body.textContent, ...attrs].join(" ");
}

describe("Dolce Wake landing (IY-3319)", () => {
  it("has the page without inlined base64 or template placeholders", () => {
    expect(existsSync(PAGE)).toBe(true);
    expect(html()).not.toContain("base64,");
    expect(html()).not.toContain("{{");
  });

  it("references only existing files and ships no unused ones", () => {
    const used = new Set(
      [...html().matchAll(/\/media\/dolce-wake\/([\w.-]+)/g)].map((m) => m[1])
    );
    expect(used.size).toBeGreaterThan(0);
    expect([...used].sort()).toEqual(readdirSync(path.join(PUBLIC, MEDIA)).sort());
  });

  it("mentions no Cutfish, menu, prices or guest numbers", () => {
    const text = visibleText();
    expect(text).not.toMatch(/cut\s*fish/i);
    expect(text).not.toMatch(/\bmenu\b/i);
    expect(text).not.toMatch(/\bAED\b|\bUSD\b|\bdirhams?\b|[$€£]|\bprices?\b/i);
    expect(text).not.toMatch(/\b\d+\s*(guests?|people|persons?|pax)\b|\bup to \d+/i);
  });

  it("uses the company contacts from SITE_CONFIG", () => {
    const links = [...dom().querySelectorAll("a[href]")].map((a) => a.getAttribute("href")!);
    expect(links.filter((h) => h.includes("wa.me"))).toEqual(Array(3).fill(SITE_CONFIG.whatsapp));
    expect(links.filter((h) => h.startsWith("tel:"))).toEqual([
      `tel:+${SITE_CONFIG.phone.replace(/\D/g, "")}`,
    ]);
    expect(links.filter((h) => h.startsWith("mailto:"))).toEqual([`mailto:${SITE_CONFIG.email}`]);
    const text = visibleText();
    expect(text).toContain(SITE_CONFIG.legalName);
    expect(text).toContain(SITE_CONFIG.license);
  });

  it("has description, canonical, link preview, counters and the Otmetka button", () => {
    const doc = dom();
    const meta = (key: string) =>
      doc.querySelector(`meta[name="${key}"], meta[property="${key}"]`)?.getAttribute("content");
    expect(meta("description")).toBeTruthy();
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(URL);
    expect(meta("og:url")).toBe(URL);
    expect(meta("og:title")).toBeTruthy();
    const image = meta("og:image")!;
    expect(image.startsWith(SITE_CONFIG.url + MEDIA)).toBe(true);
    expect(existsSync(path.join(PUBLIC, image.slice(SITE_CONFIG.url.length)))).toBe(true);
    expect(html()).toContain(`gtag('config','${SITE_CONFIG.googleAnalyticsId}')`);
    expect(html()).toContain('ym(114603316,"init"');
    expect(doc.querySelector('script[src="https://hub.sazanoff.ru/_otmetka/otmetka.js"]')).not.toBeNull();
  });

  it("opens by the short address", async () => {
    const rewrites = await nextConfig.rewrites!();
    expect(Array.isArray(rewrites) ? rewrites : rewrites.beforeFiles).toContainEqual({
      source: "/dolce-wake",
      destination: "/dolce-wake.html",
    });
  });
});
