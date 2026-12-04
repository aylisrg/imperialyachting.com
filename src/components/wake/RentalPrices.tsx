import Link from "next/link";
import { WakeHead } from "@/components/wake/blocks";
import type { RentalPriceRow } from "@/lib/rental-prices";

const aed = (amount: number) => `AED ${amount.toLocaleString("en-US")}`;

/** IY-2798: price summary per yacht on /services/charter. */
export function RentalPrices({ rows }: { rows: RentalPriceRow[] }) {
  return (
    <>
      <WakeHead title="Yacht rental prices in Dubai" />
      <div className="w-table-wrap">
        <table className="w-table w-rent-table">
          <thead>
            <tr>
              <th scope="col">Yacht</th>
              <th scope="col">Hourly</th>
              <th scope="col">Day charter</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.slug}>
                <td><Link href={`/fleet/${row.slug}`}>{row.name}</Link></td>
                <td>{row.hourly == null ? "—" : <>{aed(row.hourly)} /hr</>}</td>
                <td>
                  {row.day == null ? "—" : aed(row.day)}
                  {row.day == null ? null : <small>{row.hours ? `${row.hours} hours` : "Duration on request"}</small>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="w-rent-note w-mute">Day charter: VAT included, per yacht. Regular non-holiday dates.</p>
    </>
  );
}
