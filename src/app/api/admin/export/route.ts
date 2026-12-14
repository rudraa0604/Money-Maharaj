import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApiSession, writeAuditLog } from "@/backend/admin/auth";
import { buildCsv } from "@/backend/admin/csv";
import { createUserServerClient } from "@/backend/db/supabase/user";

const dateRangeSchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export async function GET(request: Request) {
  const { session, status } = await requireAdminApiSession({
    requiredRole: "admin",
  });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status });
  }

  const { searchParams } = new URL(request.url);
  const parsed = dateRangeSchema.safeParse({
    from: searchParams.get("from") ?? undefined,
    to: searchParams.get("to") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid date range" }, { status: 400 });
  }

  const supabase = await createUserServerClient();
  let query = supabase
    .from("leads")
    .select(
      "id, service, intent, name, city, preferred_time, status, note, created_at, contacts(wa_id, language)"
    )
    .order("created_at", { ascending: false })
    .limit(5000);

  if (parsed.data.from) {
    query = query.gte("created_at", `${parsed.data.from}T00:00:00.000Z`);
  }
  if (parsed.data.to) {
    query = query.lte("created_at", `${parsed.data.to}T23:59:59.999Z`);
  }

  const { data: leads, error } = await query;
  if (error) {
    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }

  await writeAuditLog({
    actor: session.userId,
    action: "export_leads_csv",
    entity: "leads",
    meta: {
      from: parsed.data.from ?? null,
      to: parsed.data.to ?? null,
      count: leads?.length ?? 0,
    },
  });

  const headers = [
    "Lead ID",
    "Created At",
    "Name",
    "WhatsApp",
    "Language",
    "City",
    "Service",
    "Intent",
    "Preferred Time",
    "Status",
    "Note",
  ];

  const rows = (leads ?? []).map((lead) => {
    const contact = Array.isArray(lead.contacts)
      ? lead.contacts[0]
      : (lead.contacts as { wa_id?: string; language?: string } | null);
    return [
      lead.id,
      lead.created_at,
      lead.name ?? "",
      contact?.wa_id ?? "",
      contact?.language ?? "",
      lead.city ?? "",
      lead.service,
      lead.intent,
      lead.preferred_time ?? "",
      lead.status,
      lead.note ?? "",
    ];
  });

  const csv = buildCsv(headers, rows);

  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="money-maharaj-leads.csv"',
      "Cache-Control": "no-store",
    },
  });
}
