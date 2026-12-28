import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchCharterRates, minimumCharterRate } from "../charter-rates";

afterEach(() => vi.unstubAllGlobals());

function stubCatalog(records: Record<number, { name: string; currency: string; retail_price: number }>) {
  vi.stubGlobal("fetch", vi.fn(async (url: string) => {
    const id = Number(url.split("/").at(-1));
    const boat = records[id];
    return boat ? Response.json({ id, ...boat }) : new Response(null, { status: 404 });
  }));
}

describe("charter rates from the boat catalog", () => {
  it("uses the current retail rates and preserves the existing fleet links", async () => {
    stubCatalog({
      1: { name: "First boat", currency: "AED", retail_price: 1100 },
      878: { name: "Second boat", currency: "AED", retail_price: 2200 },
      1654: { name: "Third boat", currency: "AED", retail_price: 1700 },
    });

    const rates = await fetchCharterRates();
    expect(rates.map(({ slug, hourly }) => ({ slug, hourly }))).toEqual([
      { slug: "vd-40", hourly: 1100 },
      { slug: "monte-carlo-6", hourly: 2200 },
      { slug: "maybach", hourly: 1700 },
    ]);
    expect(minimumCharterRate(rates)).toBe(1100);
  });

  it("omits unavailable or non-AED rates and makes no fleet-wide price claim", async () => {
    stubCatalog({
      878: { name: "Second boat", currency: "USD", retail_price: 20 },
      1654: { name: "Third boat", currency: "AED", retail_price: 1700 },
    });

    const rates = await fetchCharterRates();
    expect(rates).toEqual([{ slug: "maybach", name: "Third boat", hourly: 1700 }]);
    expect(minimumCharterRate(rates)).toBeNull();
  });
});
