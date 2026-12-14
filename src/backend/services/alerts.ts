import "server-only";
import { Resend } from "resend";
import { getServerEnv } from "@/backend/config/env";
import { getSiteBaseUrl } from "@/frontend/lib/seo";
import { logSafeError } from "@/backend/services/logger";

export async function sendOverdueLeadAlert(params: {
  overdueCount: number;
}): Promise<{ sent: boolean; reason?: string }> {
  const env = getServerEnv();
  if (!env.RESEND_API_KEY || !env.OWNER_ALERT_EMAIL) {
    return { sent: false, reason: "resend_not_configured" };
  }

  if (params.overdueCount <= 0) {
    return { sent: false, reason: "no_overdue_leads" };
  }

  try {
    const resend = new Resend(env.RESEND_API_KEY);
    const adminUrl = `${getSiteBaseUrl()}/admin/leads`;

    await resend.emails.send({
      from: "Money Maharaj Alerts <alerts@resend.dev>",
      to: env.OWNER_ALERT_EMAIL,
      subject: `[Money Maharaj] ${params.overdueCount} overdue lead(s) waiting > 2 hours`,
      text: [
        `Hello,`,
        ``,
        `There are currently ${params.overdueCount} WhatsApp lead(s) in "New" status for more than 2 hours.`,
        `Please review and assign them in the Money Maharaj Admin Dashboard:`,
        `${adminUrl}`,
        ``,
        `Note: Customer personal details are intentionally omitted from email alerts.`,
      ].join("\n"),
    });

    return { sent: true };
  } catch (err) {
    logSafeError("alerts", err);
    return { sent: false, reason: "send_failed" };
  }
}
