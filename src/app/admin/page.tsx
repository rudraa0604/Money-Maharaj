import { Users, MessageCircle, Sparkles, CheckCircle2, AlertTriangle } from "lucide-react";
import { requireAdminSession } from "@/backend/admin/auth";
import { createUserServerClient } from "@/backend/db/supabase/user";
import { AdminShell } from "@/frontend/components/admin/AdminShell";
import { KpiCard } from "@/frontend/components/admin/KpiCard";
import {
  OverviewCharts,
  type DailySeriesPoint,
  type FunnelPoint,
  type ServiceCountPoint,
} from "@/frontend/components/admin/Charts";
import { ADMIN_LABELS, isLeadOverdue } from "@/backend/admin/labels";
import type { LeadService, LeadStatus } from "@/backend/db/supabase/types";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const session = await requireAdminSession();
  const { days: daysParam } = await searchParams;
  const days = daysParam === "7" ? 7 : daysParam === "90" ? 90 : 30;

  const supabase = await createUserServerClient();
  const now = new Date();
  const startRange = new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString();
  const todayStart = new Date(now.toISOString().slice(0, 10) + "T00:00:00.000Z").toISOString();
  const sevenDaysStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const thirtyDaysStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();

  const [{ data: events }, { data: leads }, { count: newChatsCount }] =
    await Promise.all([
      supabase
        .from("events")
        .select("event_type, visitor_hash, created_at")
        .gte("created_at", thirtyDaysStart),
      supabase
        .from("leads")
        .select("id, service, intent, status, created_at")
        .gte("created_at", startRange),
      supabase
        .from("contacts")
        .select("id", { count: "exact", head: true })
        .gte("created_at", startRange),
    ]);

  const evList = events ?? [];
  const leadList = leads ?? [];

  const uniqueToday = new Set(
    evList
      .filter((e) => e.event_type === "page_view" && e.created_at >= todayStart)
      .map((e) => e.visitor_hash)
  ).size;
  const unique7 = new Set(
    evList
      .filter((e) => e.event_type === "page_view" && e.created_at >= sevenDaysStart)
      .map((e) => e.visitor_hash)
  ).size;
  const unique30 = new Set(
    evList
      .filter((e) => e.event_type === "page_view")
      .map((e) => e.visitor_hash)
  ).size;

  const whatsappClicks = evList.filter(
    (e) => e.event_type === "whatsapp_click" && e.created_at >= startRange
  ).length;

  const newLeadsCount = leadList.filter((l) => l.status === "new").length;
  const readyCount = leadList.filter(
    (l) => l.intent === "ready_to_start"
  ).length;
  const convertedCount = leadList.filter(
    (l) => l.status === "converted"
  ).length;
  const overdueCount = leadList.filter((l) =>
    isLeadOverdue(l.status as LeadStatus, l.created_at as string)
  ).length;

  // Daily series for charts
  const dailyMap = new Map<string, { visitors: Set<string>; leads: number }>();
  for (let i = Math.min(days, 30) - 1; i >= 0; i--) {
    const dayStr = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    dailyMap.set(dayStr, { visitors: new Set(), leads: 0 });
  }
  for (const e of evList) {
    if (e.event_type === "page_view") {
      const bucket = dailyMap.get(String(e.created_at).slice(0, 10));
      if (bucket) bucket.visitors.add(e.visitor_hash);
    }
  }
  for (const l of leadList) {
    const bucket = dailyMap.get(String(l.created_at).slice(0, 10));
    if (bucket) bucket.leads += 1;
  }

  const dailySeries: DailySeriesPoint[] = Array.from(dailyMap.entries()).map(
    ([date, val]) => ({
      date: date.slice(5),
      visitors: val.visitors.size,
      leads: val.leads,
    })
  );

  const serviceCounter = new Map<string, number>();
  for (const l of leadList) {
    const label =
      ADMIN_LABELS.en.services[l.service as LeadService] ?? l.service;
    serviceCounter.set(label, (serviceCounter.get(label) ?? 0) + 1);
  }
  const serviceCounts: ServiceCountPoint[] = Array.from(
    serviceCounter.entries()
  ).map(([service, count]) => ({ service, count }));

  const funnel: FunnelPoint[] = (
    ["new", "contacted", "in_progress", "converted"] as const
  ).map((stage) => ({
    stage: ADMIN_LABELS.en.statuses[stage],
    count: leadList.filter((l) => l.status === stage).length,
  }));

  return (
    <AdminShell role={session.profile.role} fullName={session.profile.full_name}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-navy sm:text-3xl">
            Overview
          </h1>
          <p className="text-sm text-muted-slate">
            Visitors, WhatsApp clicks, and lead conversion summary
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-gold/30 bg-surface p-1 text-xs font-semibold">
          {([7, 30, 90] as const).map((d) => (
            <a
              key={d}
              href={`/admin?days=${d}`}
              className={`rounded-lg px-3 py-1.5 ${
                days === d
                  ? "bg-btn-primary text-on-btn-primary"
                  : "text-navy hover:bg-cream-alt"
              }`}
            >
              {d} Days
            </a>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Visitors (Today / 7d / 30d)"
          value={`${uniqueToday} / ${unique7} / ${unique30}`}
          icon={<Users className="h-5 w-5" />}
        />
        <KpiCard
          title="WhatsApp Clicks"
          value={whatsappClicks}
          subtitle={`New chats: ${newChatsCount ?? 0}`}
          icon={<MessageCircle className="h-5 w-5" />}
          tone="gold"
        />
        <KpiCard
          title="New / Ready Leads"
          value={`${newLeadsCount} / ${readyCount}`}
          subtitle="Ready to start vs New"
          icon={<Sparkles className="h-5 w-5" />}
        />
        <KpiCard
          title="Converted / Overdue"
          value={`${convertedCount} / ${overdueCount}`}
          subtitle="Overdue = New > 2h"
          icon={
            overdueCount > 0 ? (
              <AlertTriangle className="h-5 w-5 text-red-600" />
            ) : (
              <CheckCircle2 className="h-5 w-5 text-green" />
            )
          }
          tone={overdueCount > 0 ? "alert" : "green"}
        />
      </div>

      <div className="mt-8">
        <OverviewCharts
          dailySeries={dailySeries}
          serviceCounts={serviceCounts}
          funnel={funnel}
          labels={{
            dailyTitle: `Daily Visitors & Leads (${days}d)`,
            serviceTitle: "Leads by Service",
            funnelTitle: "Conversion Funnel",
            visitors: "Visitors",
            leads: "Leads",
          }}
        />
      </div>
    </AdminShell>
  );
}
