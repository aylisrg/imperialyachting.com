import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { verifyBearer } from "@/lib/api/auth";
import { getClientIp } from "@/lib/api/rateLimit";
import { logIssuance } from "@/lib/booking/issuance-log";

/**
 * Allows either the analytics cron secret (bearer token) or a logged-in
 * Supabase user (the admin dashboard, which sends cookies same-origin).
 * Returns the name for the journal, or null when there is no access.
 */
async function whoIsAsking(request: Request): Promise<string | null> {
  if (verifyBearer(request, process.env.ANALYTICS_CRON_SECRET)) return "крон по ключу";

  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user ? `админ ${user.id.slice(0, 8)}` : null;
}

function journal(request: Request, what: string, who: string | null, issued: boolean) {
  logIssuance("аналитики", [what], `${who ?? "не назван"}, от ${getClientIp(request)}`, issued ? "отдано" : "отказ");
}

/**
 * GET /api/analytics/hypotheses
 * Returns hypotheses, optionally filtered by report_id or status.
 * Query params: ?report_id=xxx&status=new&limit=50
 */
export async function GET(request: Request) {
  const who = await whoIsAsking(request);
  if (!who) {
    journal(request, "гипотезы", who, false);
    return NextResponse.json({ error: "вне допуска" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const reportId = searchParams.get("report_id");
  const status = searchParams.get("status");
  const limit = Math.min(Number(searchParams.get("limit") ?? 50), 100);

  const supabase = await createServerSupabase();

  let query = supabase
    .from("analytics_hypotheses")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (reportId) query = query.eq("report_id", reportId);
  if (status) query = query.eq("status", status);

  const { data, error } = await query;

  if (error) {
    journal(request, "гипотезы", who, false);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  journal(request, "гипотезы", who, true);
  return NextResponse.json({ hypotheses: data });
}

/**
 * PATCH /api/analytics/hypotheses
 * Update a hypothesis status/notes.
 * Body: { id: string, status?: string, notes?: string }
 */
export async function PATCH(request: Request) {
  const who = await whoIsAsking(request);
  if (!who) {
    journal(request, "изменение гипотезы", who, false);
    return NextResponse.json({ error: "вне допуска" }, { status: 401 });
  }

  const body = await request.json();
  const { id, status, notes } = body;

  if (!id) {
    journal(request, "изменение гипотезы", who, false);
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const supabase = await createServerSupabase();

  const updateData: Record<string, string> = { updated_at: new Date().toISOString() };
  if (status) updateData.status = status;
  if (notes !== undefined) updateData.notes = notes;

  const { data, error } = await supabase
    .from("analytics_hypotheses")
    .update(updateData)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    journal(request, "изменение гипотезы", who, false);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  journal(request, "изменение гипотезы", who, true);
  return NextResponse.json({ hypothesis: data });
}
