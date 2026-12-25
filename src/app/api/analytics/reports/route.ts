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
 * GET /api/analytics/reports
 * Returns list of analytics reports, most recent first.
 * Query params: ?limit=10&offset=0
 */
export async function GET(request: Request) {
  const who = await whoIsAsking(request);
  if (!who) {
    journal(request, "отчёты", who, false);
    return NextResponse.json({ error: "вне допуска" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const limit = Math.min(Number(searchParams.get("limit") ?? 10), 50);
  const offset = Number(searchParams.get("offset") ?? 0);

  const supabase = await createServerSupabase();

  const { data: reports, error, count } = await supabase
    .from("analytics_reports")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    journal(request, "отчёты", who, false);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Fetch hypotheses for the most recent report
  let hypotheses = null;
  if (reports && reports.length > 0) {
    const firstReport = reports[0] as { id: string };
    const { data } = await supabase
      .from("analytics_hypotheses")
      .select("*")
      .eq("report_id", firstReport.id)
      .order("created_at", { ascending: true });
    hypotheses = data;
  }

  journal(request, "отчёты", who, true);
  return NextResponse.json({
    reports,
    latest_hypotheses: hypotheses,
    total: count,
  });
}
