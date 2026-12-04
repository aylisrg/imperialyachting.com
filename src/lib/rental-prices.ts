import { fullDayCharters, getFullDayCharter, publicCharterPricing } from "./day-charters";
import { getHourlyRate } from "./pricing";
import type { Yacht } from "@/types/yacht";

/** IY-2798: rental prices for search, read from the same data the yacht cards use. */
export interface RentalPriceRow {
  slug: string;
  name: string;
  hourly: number | null;
  day: number | null;
  hours: number | null;
}

export function rentalPriceRows(yachts: Pick<Yacht, "slug" | "name" | "pricing">[]): RentalPriceRow[] {
  // Without the fleet read the fixed day list is still true; hourly rates live in the database only.
  if (yachts.length === 0) {
    return fullDayCharters.map((c) => ({ slug: c.slug, name: c.name, hourly: null, day: c.price, hours: c.hours }));
  }
  return yachts.map((yacht) => {
    const pricing = publicCharterPricing(yacht);
    const days = pricing.flatMap((row) => (row.daily == null ? [] : [row.daily]));
    return {
      slug: yacht.slug,
      name: yacht.name,
      hourly: getHourlyRate(pricing),
      day: days.length ? Math.min(...days) : null,
      hours: getFullDayCharter(yacht.slug)?.hours ?? null,
    };
  });
}

/** The price in the title is the lowest hourly rate on the fleet cards; no rate, no price. */
export function rentalCharterTitle(rows: Pick<RentalPriceRow, "hourly">[]): string {
  const rates = rows.flatMap((row) => (row.hourly == null ? [] : [row.hourly]));
  const base = "Yacht Rental & Charter Dubai";
  return rates.length ? `${base} from AED ${Math.min(...rates).toLocaleString("en-US")}/hr` : base;
}
