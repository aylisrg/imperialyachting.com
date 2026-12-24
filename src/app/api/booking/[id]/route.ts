import { NextResponse } from "next/server";
import { rateLimit, getClientIp } from "@/lib/api/rateLimit";
import { jsonError } from "@/lib/api/errors";
import { getBookingWithExtras } from "@/lib/booking/bookings-db";
import { logBookingIssuance } from "@/lib/booking/issuance-log";

export const dynamic = "force-dynamic";

/**
 * GET /api/booking/[id]
 * Status for the /booking/[id] page's polling client, and nothing else: whoever
 * holds the link gets no name, email, dates or amounts as data (R-1112).
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const ip = getClientIp(request);
  const limit = rateLimit(`booking-status:${ip}`, { limit: 30, windowMs: 60_000 });
  if (!limit.ok) {
    return jsonError(429, "rate_limited", "Too many requests. Please try again later.");
  }

  const { id } = await params;

  const data = await getBookingWithExtras(id);
  if (!data) {
    logBookingIssuance("статус", id, ip, "отказ");
    return jsonError(404, "not_found", `No booking found for id "${id}".`);
  }

  logBookingIssuance("статус", id, ip, "отдано");
  return NextResponse.json({ id: data.booking.id, status: data.booking.status });
}
