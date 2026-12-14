import { requireAdminSession } from "@/backend/admin/auth";
import { createUserServerClient } from "@/backend/db/supabase/user";
import { AdminShell } from "@/frontend/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminAuditPage() {
  const session = await requireAdminSession({ requiredRole: "admin" });
  const supabase = await createUserServerClient();

  const { data: logs } = await supabase
    .from("audit_log")
    .select("id, actor, action, entity, entity_id, meta, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <AdminShell role={session.profile.role} fullName={session.profile.full_name}>
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-bold text-navy sm:text-3xl">
          Audit Log
        </h1>
        <p className="text-sm text-muted-slate">
          Immutable log of sensitive administrative actions and CSV exports
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gold/25 bg-surface shadow-gold-soft">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="border-b border-gold/20 bg-cream-alt/70 text-xs uppercase text-navy">
            <tr>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Entity</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Metadata</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gold/15">
            {(logs ?? []).length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-muted-slate"
                >
                  No audit records yet.
                </td>
              </tr>
            ) : (
              (logs ?? []).map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3 text-xs text-muted-slate">
                    {new Date(row.created_at).toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 font-semibold text-navy">
                    {row.action}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {row.entity}
                    {row.entity_id ? ` (${row.entity_id.slice(0, 8)}…)` : ""}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-slate">
                    {row.actor ? `${row.actor.slice(0, 8)}…` : "system"}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-navy-soft">
                    {JSON.stringify(row.meta)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
