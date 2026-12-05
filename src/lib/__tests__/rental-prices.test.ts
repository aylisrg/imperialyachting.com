import { describe, expect, it } from "vitest";
import { rentalCharterTitle, rentalPriceRows } from "../rental-prices";
import { fullDayCharters } from "../day-charters";
import type { Yacht } from "@/types/yacht";

const yacht = (slug: string, name: string, hourly: number | null, daily: number | null): Pick<Yacht, "slug" | "name" | "pricing"> => ({
  slug,
  name,
  pricing: [{ season: "", period: "", hourly, daily, weekly: null, monthly: null }],
});

describe("rental prices (IY-2798)", () => {
  it("takes hourly rates from the yacht records and day prices from the day-charter list", () => {
    const rows = rentalPriceRows([yacht("vd-40", "Van Dutch 40", 1234, 99999), yacht("evo4", "Evo 43", null, 99999)]);
    const day = (slug: string) => fullDayCharters.find((c) => c.slug === slug)!.price;
    expect(rows[0]).toMatchObject({ hourly: 1234, day: day("vd-40") });
    expect(rows[1]).toMatchObject({ hourly: null, day: day("evo4") });
  });

  it("puts the lowest hourly rate in the title", () => {
    const rows = rentalPriceRows([yacht("monte-carlo-6", "Moneta", 4321, null), yacht("maybach", "Maybach", 1234, null)]);
    expect(rentalCharterTitle(rows)).toBe("Yacht Rental & Charter Dubai from AED 1,234/hr");
  });

  it("names no hourly price when the fleet read gives nothing", () => {
    const rows = rentalPriceRows([]);
    expect(rows).toHaveLength(fullDayCharters.length);
    expect(rows.every((row) => row.hourly === null)).toBe(true);
    expect(rentalCharterTitle(rows)).toBe("Yacht Rental & Charter Dubai");
  });
});
