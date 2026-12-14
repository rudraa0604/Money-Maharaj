import { NextResponse } from "next/server";
import { getServerEnv } from "@/backend/config/env";
import { verifyCronBearer } from "@/backend/services/cron-auth";
import { createServiceRoleClient } from "@/backend/db/supabase/server";
import { sendOverdueLeadAlert } from "@/backend/services/alerts";
import { logSafeError, logSafeInfo } from "@/backend/services/logger";

/**
 * Scheduled maintenance endpoint (Vercel Cron / external scheduler).
 * Primary daily retention runs via Supabase pg_cron (`purge_old_data`);
 * this job flags/alerts overdue new leads (>2h) and ensures retention stays current.
 */
export async function GET(request: Request) {
  try {
    const env = getServerEnv();
    if (!verifyCronBearer(request.headers.get("authorization"), env.CRON_SECRET)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ ok: true, skipped: "supabase_not_configured" });
    }

    const supabase = createServiceRoleClient();
    const twoHoursAgoIso = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();

    const { count: overdueCount, error: overdueErr } = await supabase
      .from("leads")
      .select("id", { count: "exact", head: true })
      .eq("status", "new")
      .lt("created_at", twoHoursAgoIso);

    if (overdueErr) {
      logSafeError("cron-overdue", overdueErr.message);
      return NextResponse.json({ error: "Maintenance query failed" }, { status: 500 });
    }

    const alertResult = await sendOverdueLeadAlert({
      overdueCount: overdueCount ?? 0,
    });

    // Run retention cleanup (idempotent with Supabase pg_cron)
    const { error: purgeErr } = await supabase.rpc("purge_old_data");
    if (purgeErr) {
      logSafeError("cron-purge", purgeErr.message);
    }

    logSafeInfo(
      "cron-maintenance",
      `completed overdueCount=${overdueCount ?? 0} alertSent=${alertResult.sent}`
    );

    return NextResponse.json({
      ok: true,
      overdueCount: overdueCount ?? 0,
      alertSent: alertResult.sent,
    });
  } catch (err) {
    logSafeError("cron-maintenance", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
