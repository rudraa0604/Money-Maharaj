"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface DailySeriesPoint {
  date: string;
  visitors: number;
  leads: number;
}

export interface ServiceCountPoint {
  service: string;
  count: number;
}

export interface FunnelPoint {
  stage: string;
  count: number;
}

export function OverviewCharts({
  dailySeries,
  serviceCounts,
  funnel,
  labels,
}: {
  dailySeries: DailySeriesPoint[];
  serviceCounts: ServiceCountPoint[];
  funnel: FunnelPoint[];
  labels: {
    dailyTitle: string;
    serviceTitle: string;
    funnelTitle: string;
    visitors: string;
    leads: string;
  };
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-gold/25 bg-surface p-5 shadow-gold-soft">
        <h2 className="mb-4 font-heading text-base font-bold text-navy">
          {labels.dailyTitle}
        </h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dailySeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(185,201,217,0.18)" />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#9FB4CA" }} />
              <YAxis tick={{ fontSize: 12, fill: "#9FB4CA" }} allowDecimals={false} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="visitors"
                name={labels.visitors}
                stroke="#66D9A5"
                fill="#20A875"
                fillOpacity={0.35}
              />
              <Area
                type="monotone"
                dataKey="leads"
                name={labels.leads}
                stroke="#C9962B"
                fill="#F3D58A"
                fillOpacity={0.35}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-gold/25 bg-surface p-5 shadow-gold-soft">
        <h2 className="mb-4 font-heading text-base font-bold text-navy">
          {labels.serviceTitle}
        </h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={serviceCounts} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(185,201,217,0.18)" />
              <XAxis type="number" tick={{ fontSize: 12, fill: "#9FB4CA" }} allowDecimals={false} />
              <YAxis
                dataKey="service"
                type="category"
                width={110}
                tick={{ fontSize: 11, fill: "#B9C9D9" }}
              />
              <Tooltip />
              <Bar dataKey="count" fill="#66D9A5" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-gold/25 bg-surface p-5 shadow-gold-soft lg:col-span-2">
        <h2 className="mb-4 font-heading text-base font-bold text-navy">
          {labels.funnelTitle}
        </h2>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={funnel}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(185,201,217,0.18)" />
              <XAxis dataKey="stage" tick={{ fontSize: 12, fill: "#B9C9D9" }} />
              <YAxis tick={{ fontSize: 12, fill: "#9FB4CA" }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#20A875" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
