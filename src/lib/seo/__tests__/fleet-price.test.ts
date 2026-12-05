import { describe, it, expect, vi, beforeEach } from "vitest";

const fetchAllYachts = vi.fn();
vi.mock("@/lib/yachts-db", () => ({ fetchAllYachts: () => fetchAllYachts() }));

const yacht = (hourly: number | null) => ({ pricing: [{ hourly, daily: null }] });

describe("hourly 'from' price in metadata follows the yacht records (IY-2074)", () => {
  beforeEach(() => {
    fetchAllYachts.mockResolvedValue([yacht(2000), yacht(null), yacht(1000), yacht(1500)]);
  });

  it("takes the lowest hourly rate", async () => {
    const { fetchMinHourlyRate, fromHourly } = await import("../fleet-price");
    expect(fromHourly(await fetchMinHourlyRate())).toBe(" from AED 1,000/hr");
  });

  it("states no price when the fleet cannot be read", async () => {
    fetchAllYachts.mockRejectedValue(new Error("down"));
    const { fetchMinHourlyRate, fromHourly } = await import("../fleet-price");
    expect(fromHourly(await fetchMinHourlyRate())).toBe("");
  });

  it("is used by the fleet and charter page descriptions", async () => {
    const fleet = await import("@/app/fleet/page");
    const charter = await import("@/app/services/charter/page");
    for (const page of [fleet, charter]) {
      const meta = await page.generateMetadata();
      expect(meta.description).toContain("from AED 1,000/hr");
      expect(meta.description).not.toContain("2,500");
    }
  }, 30000);
});
