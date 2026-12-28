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

  it("is used by the fleet page description", async () => {
    const fleet = await import("@/app/fleet/page");
    const meta = await fleet.generateMetadata();
    expect(meta.description).toContain("from AED 1,000/hr");
    expect(meta.description).not.toContain("2,500");
  }, 30000);

  it("uses the current portal retail rate in charter metadata", async () => {
    const hourlyByBoat: Record<number, number> = { 1: 1050, 878: 2100, 1654: 1575 };
    vi.stubGlobal("fetch", vi.fn(async (url: string) => {
      const id = Number(url.split("/").at(-1));
      return Response.json({ id, name: "Test boat", currency: "AED", retail_price: hourlyByBoat[id] });
    }));
    try {
      const charter = await import("@/app/services/charter/page");
      const meta = await charter.generateMetadata();
      expect(meta.title).toBe("Yacht Rental & Charter Dubai from AED 1,050/hr");
      expect(meta.description).toContain("from AED 1,050/hr");
    } finally {
      vi.unstubAllGlobals();
    }
  }, 30000);
});
