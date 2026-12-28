const charterFleet = [
  { id: 1, slug: "vd-40" },
  { id: 878, slug: "monte-carlo-6" },
  { id: 1654, slug: "maybach" },
] as const;

export interface CharterRate {
  slug: string;
  name: string;
  hourly: number;
}

/** Retail hourly rates from the command center's public boat catalog. */
export async function fetchCharterRates(): Promise<CharterRate[]> {
  const results = await Promise.all(charterFleet.map(async ({ id, slug }) => {
    try {
      const response = await fetch(`https://base.sazanoff.ru/api/boats/${id}`, {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) return null;
      const boat = await response.json();
      const hourly = boat.retail_price;
      if (boat.id !== id || boat.currency !== "AED" ||
          typeof boat.name !== "string" || !boat.name.trim() ||
          typeof hourly !== "number" || !Number.isFinite(hourly) || hourly <= 0) {
        return null;
      }
      return { slug, name: boat.name, hourly };
    } catch {
      return null;
    }
  }));
  return results.filter((rate) => rate !== null);
}

/** Omit the fleet-wide minimum if any of the published rates is unavailable. */
export function minimumCharterRate(rates: CharterRate[]): number | null {
  return rates.length === charterFleet.length
    ? Math.min(...rates.map((rate) => rate.hourly))
    : null;
}
