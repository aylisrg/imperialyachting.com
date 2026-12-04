import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/constants";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqSchema, serviceSchema, breadcrumbSchema } from "@/components/seo/schemas";
import { charterFAQ } from "@/data/faq";
import { fetchAllYachts } from "@/lib/yachts-db";
import { getDailyRate, getHourlyRate } from "@/lib/pricing";
import { fromHourly } from "@/lib/seo/fleet-price";
import { CharterPageContent } from "./CharterPageContent";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const yachts = await fetchAllYachts();
  const price = fromHourly(getHourlyRate(yachts.flatMap((yacht) => yacht.pricing)));

  return {
    title: "Yacht Charter Dubai — Hourly, Daily & Weekly Rentals",
    description:
      `Luxury yacht charter in Dubai${price}. Day, weekly & monthly charters on our owned fleet from Dubai Harbour. All-inclusive crew, fuel & amenities.`,
    alternates: { canonical: `${SITE_CONFIG.url}/services/charter` },
    openGraph: {
      title: "Yacht Charter Dubai | Imperial Yachting",
      description:
        "Charter luxury yachts in Dubai — hourly, daily & weekly. All-inclusive from Dubai Harbour.",
      url: `${SITE_CONFIG.url}/services/charter`,
      images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Yacht Charter Dubai" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "Yacht Charter Dubai | Imperial Yachting",
      description: `Luxury yacht charter${price} — all-inclusive from Dubai Harbour.`,
      images: ["/og-image.jpg"],
    },
  };
}

export default async function CharterPage() {
  // "Day Charter — starting from" follows the day rates on the yacht pages (IY-2074).
  const yachts = await fetchAllYachts();
  const hourlyFrom = getHourlyRate(yachts.flatMap((yacht) => yacht.pricing));
  const dayRates = yachts
    .map((yacht) => getDailyRate(yacht.pricing))
    .filter((rate): rate is number => rate !== null);
  const dayPriceFrom =
    dayRates.length > 0 ? `AED ${Math.min(...dayRates).toLocaleString("en-US")}` : undefined;

  return (
    <>
      <JsonLd data={faqSchema(charterFAQ)} />
      <JsonLd
        data={serviceSchema({
          name: "Luxury Yacht Charter Dubai",
          description:
            `All-inclusive crewed yacht charter from Dubai Harbour. Choose from the Monte Carlo 6 (60ft, 18 guests), Van Dutch 40 (40ft, 10 guests), EVO 43 (43ft, 12 guests) or Maybach (46ft, 12 guests). Rates${fromHourly(hourlyFrom)} including captain, crew, fuel and amenities.`,
          url: `${SITE_CONFIG.url}/services/charter`,
          priceFrom: hourlyFrom ?? undefined,
          priceCurrency: "AED",
        })}
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: "/" },
          { name: "Services", url: "/services" },
          { name: "Yacht Charter Dubai", url: "/services/charter" },
        ])}
      />
      <CharterPageContent dayPriceFrom={dayPriceFrom} />
    </>
  );
}
