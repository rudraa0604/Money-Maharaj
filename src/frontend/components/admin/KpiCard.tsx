import type * as React from "react";
import { cn } from "@/frontend/lib/utils";

export function KpiCard({
  title,
  value,
  subtitle,
  icon,
  tone = "default",
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  tone?: "default" | "gold" | "green" | "alert";
}) {
  const toneBorder = {
    default: "border-gold/25",
    gold: "border-gold/50",
    green: "border-green/35",
    alert: "border-red-400/50 bg-red-500/10",
  }[tone];

  return (
    <div
      className={cn(
        "rounded-2xl border bg-surface p-5 shadow-gold-soft transition-shadow hover:shadow-md",
        toneBorder
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-slate">
            {title}
          </p>
          <p className="mt-2 font-heading text-3xl font-bold text-navy">
            {value}
          </p>
          {subtitle ? (
            <p className="mt-1 text-xs text-muted-slate">{subtitle}</p>
          ) : null}
        </div>
        {icon ? (
          <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream-alt text-gold">
            {icon}
          </div>
        ) : null}
      </div>
    </div>
  );
}
