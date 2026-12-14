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
      <div className="rounded-2xl border border-gold/25 bg-white p-5 shadow-gold-soft">
        <h2 className="mb-4 font-heading text-base font-bold text-navy">
          {labels.dailyTitle}
        </h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dailySeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0E3C6" />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#5B6577" }} />
              <YAxis tick={{ fontSize: 12, fill: "#5B6577" }} allowDecimals={false} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="visitors"
                name={labels.visitors}
                stroke="#C9962B"
                fill="#F3D58A"
                fillOpacity={0.45}
              />
              <Area
                type="monotone"
                dataKey="leads"
                name={labels.leads}
                stroke="#1E8E3E"
                fill="#E6F5EA"
                fillOpacity={0.75}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-gold/25 bg-white p-5 shadow-gold-soft">
        <h2 className="mb-4 font-heading text-base font-bold text-navy">
          {labels.serviceTitle}
        </h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={serviceCounts} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0E3C6" />
              <XAxis type="number" tick={{ fontSize: 12, fill: "#5B6577" }} allowDecimals={false} />
              <YAxis
                dataKey="service"
                type="category"
                width={110}
                tick={{ fontSize: 11, fill: "#0B1F3A" }}
              />
              <Tooltip />
              <Bar dataKey="count" fill="#0B1F3A" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-gold/25 bg-white p-5 shadow-gold-soft lg:col-span-2">
        <h2 className="mb-4 font-heading text-base font-bold text-navy">
          {labels.funnelTitle}
        </h2>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={funnel}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0E3C6" />
              <XAxis dataKey="stage" tick={{ fontSize: 12, fill: "#0B1F3A" }} />
              <YAxis tick={{ fontSize: 12, fill: "#5B6577" }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#1E8E3E" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
