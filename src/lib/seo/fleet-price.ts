import { getHourlyRate } from "@/lib/pricing";
import { fetchAllYachts } from "@/lib/yachts-db";

/**
 * The "from AED …/hr" claim in titles and markup comes from the same yacht
 * records the fleet cards render (IY-2074). Without them no number is stated.
 */
export async function fetchMinHourlyRate(): Promise<number | null> {
  try {
    const yachts = await fetchAllYachts();
    return getHourlyRate(yachts.flatMap((yacht) => yacht.pricing));
  } catch (error) {
    console.error("[fleet-price] Failed to read hourly rates:", error);
    return null;
  }
}

/** " from AED 1,000/hr", or an empty string when no rate is known. */
export function fromHourly(rate: number | null): string {
  return rate === null ? "" : ` from AED ${rate.toLocaleString("en-US")}/hr`;
}
