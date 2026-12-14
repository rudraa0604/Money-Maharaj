import { requireAdminSession } from "@/backend/admin/auth";
import { createUserServerClient } from "@/backend/db/supabase/user";
import { AdminShell } from "@/frontend/components/admin/AdminShell";
import { createStaffAction, toggleStaffAction } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

export default async function AdminStaffPage() {
  const session = await requireAdminSession({ requiredRole: "admin" });
  const supabase = await createUserServerClient();

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name, role, is_active, created_at")
    .order("created_at", { ascending: true });

  return (
    <AdminShell role={session.profile.role} fullName={session.profile.full_name}>
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-bold text-navy sm:text-3xl">
          Staff Management
        </h1>
        <p className="text-sm text-muted-slate">
          Admin-only user provisioning and role controls
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          action={createStaffAction}
          className="space-y-4 rounded-2xl border border-gold/25 bg-surface p-6 shadow-gold-soft lg:col-span-4"
        >
          <h2 className="font-heading text-lg font-bold text-navy">
            Add Staff Member
          </h2>
          <div>
            <label
              htmlFor="staff-name"
              className="block text-xs font-semibold text-navy"
            >
              Full Name
            </label>
            <input
              id="staff-name"
              name="fullName"
              required
              minLength={2}
              className="mt-1 h-10 w-full rounded-xl border border-gold/30 bg-warm-white px-3 text-sm text-navy"
            />
          </div>
          <div>
            <label
              htmlFor="staff-email"
              className="block text-xs font-semibold text-navy"
            >
              Email
            </label>
            <input
              id="staff-email"
              name="email"
              type="email"
              required
              className="mt-1 h-10 w-full rounded-xl border border-gold/30 bg-warm-white px-3 text-sm text-navy"
            />
          </div>
          <div>
            <label
              htmlFor="staff-password"
              className="block text-xs font-semibold text-navy"
            >
              Temporary Password (min 12 chars)
            </label>
            <input
              id="staff-password"
              name="password"
              type="password"
              required
              minLength={12}
              className="mt-1 h-10 w-full rounded-xl border border-gold/30 bg-warm-white px-3 text-sm text-navy"
            />
          </div>
          <div>
            <label
              htmlFor="staff-role"
              className="block text-xs font-semibold text-navy"
            >
              Role
            </label>
            <select
              id="staff-role"
              name="role"
              defaultValue="staff"
              className="mt-1 h-10 w-full rounded-xl border border-gold/30 bg-warm-white px-3 text-sm text-navy"
            >
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <button
            type="submit"
            className="h-10 w-full rounded-xl bg-btn-primary text-sm font-semibold text-on-btn-primary hover:opacity-90 cursor-pointer"
          >
            Create Staff User
          </button>
        </form>

        <div className="overflow-x-auto rounded-2xl border border-gold/25 bg-surface shadow-gold-soft lg:col-span-8">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gold/20 bg-cream-alt/70 text-xs uppercase text-navy">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold/15">
              {(profiles ?? []).map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-semibold text-navy">
                    {p.full_name}
                  </td>
                  <td className="px-4 py-3">{p.role}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        p.is_active
                          ? "bg-green-light text-green"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {p.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <form
                      action={toggleStaffAction}
                      className="flex flex-wrap items-center gap-2"
                    >
                      <input type="hidden" name="profileId" value={p.id} />
                      <select
                        name="role"
                        defaultValue={p.role}
                        aria-label={`Role for ${p.full_name}`}
                        className="h-8 rounded-lg border border-gold/30 bg-warm-white px-2 text-xs"
                      >
                        <option value="staff">staff</option>
                        <option value="admin">admin</option>
                      </select>
                      <select
                        name="isActive"
                        defaultValue={p.is_active ? "true" : "false"}
                        aria-label={`Active status for ${p.full_name}`}
                        className="h-8 rounded-lg border border-gold/30 bg-warm-white px-2 text-xs"
                      >
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                      </select>
                      <button
                        type="submit"
                        className="h-8 rounded-lg bg-btn-primary px-3 text-xs font-semibold text-on-btn-primary cursor-pointer"
                      >
                        Save
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
