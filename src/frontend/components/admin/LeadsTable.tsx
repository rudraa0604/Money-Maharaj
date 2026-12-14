"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { flexRender } from "@tanstack/react-table";
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useLegacyTable,
  type LegacyColumnDef,
} from "@tanstack/react-table/legacy";
import { Download, Search } from "lucide-react";
import type { LeadIntent, LeadService, LeadStatus, ProfileRole } from "@/backend/db/supabase/types";
import {
  ADMIN_LABELS,
  ADMIN_STATUS_COLORS,
  isLeadOverdue,
} from "@/backend/admin/labels";
import { cn } from "@/frontend/lib/utils";

export interface LeadRowItem {
  id: string;
  name: string | null;
  city: string | null;
  service: LeadService;
  intent: LeadIntent;
  status: LeadStatus;
  preferredTime: string | null;
  assignedTo: string | null;
  assignedName: string | null;
  waId: string | null;
  createdAt: string;
}

export function LeadsTable({
  leads,
  staffOptions,
  role,
}: {
  leads: LeadRowItem[];
  staffOptions: Array<{ id: string; fullName: string }>;
  role: ProfileRole;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [serviceFilter, setServiceFilter] = useState<string>("all");
  const [intentFilter, setIntentFilter] = useState<string>("all");
  const [assignedFilter, setAssignedFilter] = useState<string>("all");
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((row) => {
      if (statusFilter !== "all" && row.status !== statusFilter) return false;
      if (serviceFilter !== "all" && row.service !== serviceFilter) return false;
      if (intentFilter !== "all" && row.intent !== intentFilter) return false;
      if (assignedFilter === "unassigned" && row.assignedTo !== null) return false;
      if (
        assignedFilter !== "all" &&
        assignedFilter !== "unassigned" &&
        row.assignedTo !== assignedFilter
      ) {
        return false;
      }
      if (fromDate && row.createdAt.slice(0, 10) < fromDate) return false;
      if (toDate && row.createdAt.slice(0, 10) > toDate) return false;
      if (q) {
        const hay = `${row.name ?? ""} ${row.city ?? ""} ${row.waId ?? ""} ${row.service}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    leads,
    search,
    statusFilter,
    serviceFilter,
    intentFilter,
    assignedFilter,
    fromDate,
    toDate,
  ]);

  const columns = useMemo<LegacyColumnDef<LeadRowItem, unknown>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Customer",
        cell: (info) => {
          const row = info.row.original;
          const overdue = isLeadOverdue(row.status, row.createdAt);
          return (
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-navy">
                  {row.name || "Customer"}
                </span>
                {overdue ? (
                  <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-700">
                    Overdue
                  </span>
                ) : null}
              </div>
              <span className="text-xs text-muted-slate">
                {row.city ?? "—"} · {row.waId ?? "—"}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: "service",
        header: "Service",
        cell: (info) => ADMIN_LABELS.en.services[info.row.original.service],
      },
      {
        accessorKey: "intent",
        header: "Intent",
        cell: (info) => ADMIN_LABELS.en.intents[info.row.original.intent],
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: (info) => {
          const st = info.row.original.status;
          return (
            <span
              className={cn(
                "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                ADMIN_STATUS_COLORS[st]
              )}
            >
              {ADMIN_LABELS.en.statuses[st]}
            </span>
          );
        },
      },
      {
        accessorKey: "assignedName",
        header: "Assigned",
        cell: (info) => info.row.original.assignedName ?? "Unassigned",
      },
      {
        accessorKey: "createdAt",
        header: "Created",
        cell: (info) =>
          new Date(info.row.original.createdAt).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
          }),
      },
    ],
    []
  );

  const table = useLegacyTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageIndex: 0, pageSize: 15 },
    },
  });

  const exportUrl = `/api/admin/export${
    fromDate || toDate
      ? `?${new URLSearchParams({
          ...(fromDate ? { from: fromDate } : {}),
          ...(toDate ? { to: toDate } : {}),
        }).toString()}`
      : ""
  }`;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-2xl border border-gold/25 bg-surface p-4 shadow-gold-soft sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search
            className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-muted-slate"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, city, phone..."
            className="h-10 w-full rounded-xl border border-gold/30 bg-warm-white pl-9 pr-3 text-sm text-navy outline-none focus:border-gold"
          />
        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-xl border border-gold/30 bg-warm-white px-3 text-sm text-navy"
        >
          <option value="all">All Statuses</option>
          {Object.entries(ADMIN_LABELS.en.statuses).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by service"
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="h-10 rounded-xl border border-gold/30 bg-warm-white px-3 text-sm text-navy"
        >
          <option value="all">All Services</option>
          {Object.entries(ADMIN_LABELS.en.services).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by intent"
          value={intentFilter}
          onChange={(e) => setIntentFilter(e.target.value)}
          className="h-10 rounded-xl border border-gold/30 bg-warm-white px-3 text-sm text-navy"
        >
          <option value="all">All Intents</option>
          {Object.entries(ADMIN_LABELS.en.intents).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by assigned staff"
          value={assignedFilter}
          onChange={(e) => setAssignedFilter(e.target.value)}
          className="h-10 rounded-xl border border-gold/30 bg-warm-white px-3 text-sm text-navy"
        >
          <option value="all">All Staff</option>
          <option value="unassigned">Unassigned</option>
          {staffOptions.map((st) => (
            <option key={st.id} value={st.id}>
              {st.fullName}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2 lg:col-span-3">
          <input
            type="date"
            aria-label="From date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="h-10 w-full rounded-xl border border-gold/30 bg-warm-white px-3 text-sm text-navy"
          />
          <input
            type="date"
            aria-label="To date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="h-10 w-full rounded-xl border border-gold/30 bg-warm-white px-3 text-sm text-navy"
          />
        </div>

        {role === "admin" ? (
          <div className="flex items-center justify-end lg:col-span-3">
            <a
              href={exportUrl}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-btn-primary px-4 text-sm font-semibold text-on-btn-primary hover:opacity-90"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export CSV</span>
            </a>
          </div>
        ) : null}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gold/25 bg-surface shadow-gold-soft">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="sticky top-0 border-b border-gold/20 bg-cream-alt/70 text-xs uppercase tracking-wide text-navy">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id} className="px-4 py-3 font-semibold">
                    {header.isPlaceholder ? null : (
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className="cursor-pointer hover:underline"
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                      </button>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-gold/15">
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-8 text-center text-muted-slate"
                >
                  No leads match the current filters.
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => router.push(`/admin/leads/${row.original.id}`)}
                  className="cursor-pointer transition-colors hover:bg-warm-white"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3.5">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-xs text-muted-slate">
        <span>
          Showing {table.getRowModel().rows.length} of {filteredData.length} leads
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
            className="rounded-xl border border-gold/30 bg-surface px-3 py-1.5 font-semibold text-navy disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
            className="rounded-xl border border-gold/30 bg-surface px-3 py-1.5 font-semibold text-navy disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
