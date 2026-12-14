import { requireAdminSession } from "@/backend/admin/auth";
import { createUserServerClient } from "@/backend/db/supabase/user";
import { AdminShell } from "@/frontend/components/admin/AdminShell";
import { LeadsTable, type LeadRowItem } from "@/frontend/components/admin/LeadsTable";
import type { LeadIntent, LeadService, LeadStatus } from "@/backend/db/supabase/types";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  const session = await requireAdminSession();
  const supabase = await createUserServerClient();

  const [{ data: leads }, { data: staff }] = await Promise.all([
    supabase
      .from("leads")
      .select(
        "id, name, city, service, intent, status, preferred_time, assigned_to, created_at, contacts(wa_id)"
      )
      .order("created_at", { ascending: false })
      .limit(1000),
    supabase
      .from("profiles")
      .select("id, full_name, is_active")
      .eq("is_active", true),
  ]);

  const staffMap = new Map<string, string>(
    (staff ?? []).map((p) => [p.id as string, p.full_name as string])
  );

  const rows: LeadRowItem[] = (leads ?? []).map((l) => {
    const contact = Array.isArray(l.contacts)
      ? l.contacts[0]
      : (l.contacts as { wa_id?: string } | null);
    return {
      id: l.id as string,
      name: (l.name as string | null) ?? null,
      city: (l.city as string | null) ?? null,
      service: l.service as LeadService,
      intent: l.intent as LeadIntent,
      status: l.status as LeadStatus,
      preferredTime: (l.preferred_time as string | null) ?? null,
      assignedTo: (l.assigned_to as string | null) ?? null,
      assignedName: l.assigned_to
        ? (staffMap.get(l.assigned_to as string) ?? null)
        : null,
      waId: contact?.wa_id ?? null,
      createdAt: l.created_at as string,
    };
  });

  const staffOptions = (staff ?? []).map((s) => ({
    id: s.id as string,
    fullName: s.full_name as string,
  }));

  return (
    <AdminShell role={session.profile.role} fullName={session.profile.full_name}>
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-bold text-navy sm:text-3xl">
          Leads
        </h1>
        <p className="text-sm text-muted-slate">
          Search, filter, assign, and track every WhatsApp enquiry
        </p>
      </div>

      <LeadsTable
        leads={rows}
        staffOptions={staffOptions}
        role={session.profile.role}
      />
    </AdminShell>
  );
}
