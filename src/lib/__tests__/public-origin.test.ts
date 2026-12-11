import { describe, it, expect, vi, afterEach } from "vitest";
import { publicOrigin } from "@/lib/public-origin";

const req = (headers: Record<string, string> = {}) =>
  new Request("http://localhost:3482/api/sales/download", { headers });

describe("publicOrigin in production", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("keeps a known host such as the sandbox", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(publicOrigin(req({ host: "iy-new.sazanoff.ru" }))).toBe("https://iy-new.sazanoff.ru");
  });

  it("never takes an unknown host into a link", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(publicOrigin(req({ "x-forwarded-host": "evil.example" }))).toBe("https://imperialyachting.com");
    expect(publicOrigin(req({ host: "localhost:3482" }))).toBe("https://imperialyachting.com");
  });
});
