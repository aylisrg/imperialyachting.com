import { describe, it, expect } from "vitest";
import nextConfig from "../../../next.config";
import { metadata as privacy } from "../privacy/page";
import { metadata as terms } from "../terms/page";
import { SITE_CONFIG } from "@/lib/constants";

describe("SEO fixes (IY-3000)", () => {
  it("privacy and terms point canonical at themselves", () => {
    expect(privacy.alternates?.canonical).toBe(`${SITE_CONFIG.url}/privacy`);
    expect(terms.alternates?.canonical).toBe(`${SITE_CONFIG.url}/terms`);
  });

  it("sends HSTS with max-age only", async () => {
    const rules = await nextConfig.headers!();
    const all = rules.find((r) => r.source === "/:path*")!;
    const hsts = all.headers.find((h) => h.key === "Strict-Transport-Security");
    expect(hsts?.value).toBe("max-age=31536000");
  });
});
