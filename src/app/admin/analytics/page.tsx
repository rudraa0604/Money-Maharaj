import { requireAdminSession } from "@/backend/admin/auth";
import { getDaysAgoIso } from "@/backend/admin/labels";
import { createUserServerClient } from "@/backend/db/supabase/user";
import { AdminShell } from "@/frontend/components/admin/AdminShell";
import { KpiCard } from "@/frontend/components/admin/KpiCard";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const session = await requireAdminSession();
  const supabase = await createUserServerClient();

  const thirtyDaysAgo = getDaysAgoIso(30);

  const { data: events } = await supabase
    .from("events")
    .select("event_type, path, service, locale, visitor_hash")
    .gte("created_at", thirtyDaysAgo);

  const list = events ?? [];

  const pageMap = new Map<string, number>();
  const serviceClickMap = new Map<string, number>();
  let hiCount = 0;
  let enCount = 0;

  for (const ev of list) {
    if (ev.locale === "hi") hiCount += 1;
    if (ev.locale === "en") enCount += 1;

    if (ev.event_type === "page_view") {
      pageMap.set(ev.path, (pageMap.get(ev.path) ?? 0) + 1);
    } else if (ev.event_type === "whatsapp_click") {
      const key = ev.service ?? "general";
      serviceClickMap.set(key, (serviceClickMap.get(key) ?? 0) + 1);
    }
  }

  const topPages = Array.from(pageMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12);
  const clicksByService = Array.from(serviceClickMap.entries()).sort(
    (a, b) => b[1] - a[1]
  );

  return (
    <AdminShell role={session.profile.role} fullName={session.profile.full_name}>
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-bold text-navy sm:text-3xl">
          Website Analytics (Last 30 Days)
        </h1>
        <p className="text-sm text-muted-slate">
          Cookie-free, hashed visitor metrics
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard title="Hindi Events" value={hiCount} tone="gold" />
        <KpiCard title="English Events" value={enCount} />
        <KpiCard
          title="Total WhatsApp Clicks"
          value={clicksByService.reduce((sum, [, c]) => sum + c, 0)}
          tone="green"
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-gold/25 bg-surface p-6 shadow-gold-soft">
          <h2 className="font-heading text-lg font-bold text-navy">
            Top Pages
          </h2>
          <ul className="mt-4 divide-y divide-gold/15 text-sm">
            {topPages.length === 0 ? (
              <li className="py-3 text-muted-slate">No page views yet.</li>
            ) : (
              topPages.map(([path, count]) => (
                <li
                  key={path}
                  className="flex items-center justify-between py-2.5"
                >
                  <span className="truncate font-mono text-xs text-navy">
                    {path}
                  </span>
                  <span className="font-semibold text-navy">{count}</span>
                </li>
              ))
            )}
          </ul>
        </div>

        <div className="rounded-2xl border border-gold/25 bg-surface p-6 shadow-gold-soft">
          <h2 className="font-heading text-lg font-bold text-navy">
            WhatsApp Clicks by Service
          </h2>
          <ul className="mt-4 divide-y divide-gold/15 text-sm">
            {clicksByService.length === 0 ? (
              <li className="py-3 text-muted-slate">No WhatsApp clicks yet.</li>
            ) : (
              clicksByService.map(([service, count]) => (
                <li
                  key={service}
                  className="flex items-center justify-between py-2.5"
                >
                  <span className="font-medium text-navy">{service}</span>
                  <span className="font-semibold text-green">{count}</span>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </AdminShell>
  );
}
