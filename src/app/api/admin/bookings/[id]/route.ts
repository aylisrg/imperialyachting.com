import { NextResponse } from "next/server";
import { z } from "zod/v4";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { parseJsonBody } from "@/lib/api/validate";
import { jsonError } from "@/lib/api/errors";
import { getClientIp } from "@/lib/api/rateLimit";
import { logIssuance } from "@/lib/booking/issuance-log";
import type { BookingRow, ExtraRow } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

function journal(request: Request, what: string, id: string, userId: string | undefined, issued: boolean) {
  const who = userId ? `админ ${userId.slice(0, 8)}` : "не назван";
  logIssuance("брони", [what, id.slice(0, 8)], `${who}, от ${getClientIp(request)}`, issued ? "отдано" : "отказ");
}

/**
 * GET /api/admin/bookings/[id]
 * The booking card of /admin/bookings/[id]: the booking, yacht name and extras.
 * Read with the admin's own session, so RLS applies as before.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { id } = await params;

  if (!user) {
    journal(request, "карточка", id, undefined, false);
    return jsonError(401, "unauthorized", "вне допуска");
  }

  const { data: bookingData } = await supabase.from("bookings").select("*").eq("id", id).single();
  if (!bookingData) {
    journal(request, "карточка", id, user.id, false);
    return jsonError(404, "not_found");
  }
  const booking = bookingData as BookingRow;

  const { data: yacht } = await supabase.from("yachts").select("name").eq("id", booking.yacht_id).single();

  const { data: extraData } = await supabase
    .from("booking_extras")
    .select("id, qty, unit_price, amount, extra_id")
    .eq("booking_id", id);
  const extraLines = (extraData ?? []) as { id: string; qty: number; unit_price: number; amount: number; extra_id: string }[];

  const extrasById: Record<string, ExtraRow> = {};
  if (extraLines.length > 0) {
    const { data: extras } = await supabase
      .from("extras")
      .select("*")
      .in("id", Array.from(new Set(extraLines.map((l) => l.extra_id))));
    for (const e of (extras ?? []) as ExtraRow[]) extrasById[e.id] = e;
  }

  journal(request, "карточка", id, user.id, true);
  return NextResponse.json(
    {
      booking,
      yachtName: (yacht as { name: string } | null)?.name ?? "",
      lines: extraLines.map((l) => ({
        id: l.id,
        qty: l.qty,
        unit_price: l.unit_price,
        amount: l.amount,
        extra: extrasById[l.extra_id] || null,
      })),
    },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}

const bodySchema = z.object({
  action: z.enum(["cancel", "mark_paid", "confirm_offline"]),
  notes: z.string().optional(),
});

const STATUS_BY_ACTION: Record<z.infer<typeof bodySchema>["action"], string> = {
  cancel: "cancelled",
  mark_paid: "paid",
  confirm_offline: "deposit_paid",
};

/**
 * PATCH /api/admin/bookings/[id]
 * Manual admin actions on a booking that RLS does not allow authenticated
 * users to perform directly (bookings has no admin write policy — every
 * mutation goes through the service-role client). Requires a logged-in
 * Supabase user (checked via the cookie-based server client); the actual
 * write uses the service-role admin client.
 *
 * Body: { action: "cancel" | "mark_paid" | "confirm_offline", notes?: string }
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { id } = await params;

  if (!user) {
    journal(request, "действие", id, undefined, false);
    return jsonError(401, "unauthorized", "вне допуска");
  }

  const result = await parseJsonBody(request, bodySchema);
  if (!result.ok) {
    journal(request, "действие", id, user.id, false);
    return result.response;
  }

  const { action, notes } = result.data;
  const status = STATUS_BY_ACTION[action];

  const admin = createAdminSupabase();

  const { data: existing, error: fetchError } = await admin
    .from("bookings")
    .select("notes")
    .eq("id", id)
    .single();

  if (fetchError || !existing) {
    journal(request, `действие ${action}`, id, user.id, false);
    return jsonError(404, "not_found");
  }

  const timestamp = new Date().toISOString();
  const appendedNote = notes && notes.trim().length > 0
    ? `[${timestamp}] ${action}: ${notes.trim()}`
    : `[${timestamp}] ${action}`;
  const combinedNotes = existing.notes
    ? `${existing.notes}\n${appendedNote}`
    : appendedNote;

  const { data, error } = await admin
    .from("bookings")
    .update({ status, notes: combinedNotes })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    journal(request, `действие ${action}`, id, user.id, false);
    return jsonError(500, "update_failed", error.message);
  }

  journal(request, `действие ${action}`, id, user.id, true);
  return NextResponse.json({ booking: data });
}
