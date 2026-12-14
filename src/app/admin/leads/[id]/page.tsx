import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle, Trash2 } from "lucide-react";
import { requireAdminSession } from "@/backend/admin/auth";
import { createUserServerClient } from "@/backend/db/supabase/user";
import { AdminShell } from "@/frontend/components/admin/AdminShell";
import {
  addLeadNoteAction,
  deleteContactDataAction,
  updateLeadAction,
} from "@/app/admin/actions";
import {
  ADMIN_LABELS,
  ADMIN_STATUS_COLORS,
  isLeadOverdue,
} from "@/backend/admin/labels";
import type { LeadIntent, LeadService, LeadStatus, PreferredTime } from "@/backend/db/supabase/types";
import { cn } from "@/frontend/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminLeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAdminSession();
  const { id } = await params;
  const supabase = await createUserServerClient();

  const { data: lead } = await supabase
    .from("leads")
    .select(
      "id, contact_id, service, intent, name, city, preferred_time, note, status, assigned_to, created_at, first_contacted_at, contacts(id, wa_id, name, language, consent_at)"
    )
    .eq("id", id)
    .maybeSingle();

  if (!lead) {
    notFound();
  }

  const contact = Array.isArray(lead.contacts)
    ? lead.contacts[0]
    : (lead.contacts as {
        id: string;
        wa_id: string;
        name: string | null;
        language: string;
        consent_at: string | null;
      } | null);

  const [{ data: notes }, { data: messages }, { data: staff }] =
    await Promise.all([
      supabase
        .from("lead_notes")
        .select("id, note, created_at, profiles(full_name)")
        .eq("lead_id", lead.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("messages")
        .select("id, direction, msg_type, body, created_at")
        .eq("contact_id", lead.contact_id)
        .order("created_at", { ascending: true })
        .limit(200),
      supabase
        .from("profiles")
        .select("id, full_name")
        .eq("is_active", true),
    ]);

  const status = lead.status as LeadStatus;
  const overdue = isLeadOverdue(status, lead.created_at as string);
  const waHref = contact?.wa_id ? `https://wa.me/${contact.wa_id}` : null;

  return (
    <AdminShell role={session.profile.role} fullName={session.profile.full_name}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/leads"
          className="inline-flex items-center gap-2 text-sm font-semibold text-navy hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Leads</span>
        </Link>

        {waHref ? (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-green px-4 text-sm font-semibold text-on-green hover:bg-green/90"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Open in WhatsApp</span>
          </a>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-gold/25 bg-surface p-6 shadow-gold-soft">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="font-heading text-2xl font-bold text-navy">
                {lead.name ?? contact?.name ?? "Customer"}
              </h1>
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                    ADMIN_STATUS_COLORS[status]
                  )}
                >
                  {ADMIN_LABELS.en.statuses[status]}
                </span>
                {overdue ? (
                  <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-700">
                    Overdue
                  </span>
                ) : null}
              </div>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs text-muted-slate">WhatsApp</dt>
                <dd className="font-semibold text-navy">{contact?.wa_id ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-slate">Language</dt>
                <dd className="font-semibold text-navy">
                  {contact?.language === "hi" ? "Hindi" : "English"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-slate">Service</dt>
                <dd className="font-semibold text-navy">
                  {ADMIN_LABELS.en.services[lead.service as LeadService]}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-slate">Intent</dt>
                <dd className="font-semibold text-navy">
                  {ADMIN_LABELS.en.intents[lead.intent as LeadIntent]}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-slate">City / Village</dt>
                <dd className="font-semibold text-navy">{lead.city ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-slate">Preferred Time</dt>
                <dd className="font-semibold text-navy">
                  {lead.preferred_time
                    ? ADMIN_LABELS.en.times[lead.preferred_time as PreferredTime]
                    : "—"}
                </dd>
              </div>
            </dl>

            {lead.note ? (
              <div className="mt-4 rounded-xl bg-warm-white p-3 text-xs text-navy-soft">
                <span className="font-semibold text-navy">Bot note: </span>
                {lead.note}
              </div>
            ) : null}
          </div>

          <form
            action={updateLeadAction}
            className="space-y-4 rounded-2xl border border-gold/25 bg-surface p-6 shadow-gold-soft"
          >
            <input type="hidden" name="leadId" value={lead.id} />
            <h2 className="font-heading text-base font-bold text-navy">
              Update Status & Assignment
            </h2>

            <div>
              <label
                htmlFor="lead-status"
                className="block text-xs font-semibold text-navy"
              >
                Status
              </label>
              <select
                id="lead-status"
                name="status"
                defaultValue={status}
                className="mt-1 h-10 w-full rounded-xl border border-gold/30 bg-warm-white px-3 text-sm text-navy"
              >
                {Object.entries(ADMIN_LABELS.en.statuses).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="lead-assigned"
                className="block text-xs font-semibold text-navy"
              >
                Assigned Staff
              </label>
              <select
                id="lead-assigned"
                name="assignedTo"
                defaultValue={lead.assigned_to ?? ""}
                className="mt-1 h-10 w-full rounded-xl border border-gold/30 bg-warm-white px-3 text-sm text-navy"
              >
                <option value="">Unassigned</option>
                {(staff ?? []).map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.full_name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="h-10 w-full rounded-xl bg-btn-primary text-sm font-semibold text-on-btn-primary hover:opacity-90 cursor-pointer"
            >
              Save Changes
            </button>
          </form>

          <div className="rounded-2xl border border-gold/25 bg-surface p-6 shadow-gold-soft">
            <h2 className="font-heading text-base font-bold text-navy">
              Staff Notes
            </h2>
            <form action={addLeadNoteAction} className="mt-3 space-y-2">
              <input type="hidden" name="leadId" value={lead.id} />
              <textarea
                name="note"
                required
                maxLength={1000}
                rows={3}
                placeholder="Add follow-up note (never enter PAN/Aadhaar/OTP)..."
                className="w-full rounded-xl border border-gold/30 bg-warm-white p-3 text-sm text-navy outline-none focus:border-gold"
              />
              <button
                type="submit"
                className="h-9 rounded-xl bg-green px-4 text-xs font-semibold text-on-green hover:bg-green/90 cursor-pointer"
              >
                Add Note
              </button>
            </form>

            <ul className="mt-4 space-y-2.5">
              {(notes ?? []).map((n) => {
                const authorProfile = Array.isArray(n.profiles)
                  ? n.profiles[0]
                  : (n.profiles as { full_name?: string } | null);
                return (
                  <li
                    key={n.id}
                    className="rounded-xl border border-gold/20 bg-warm-white p-3 text-sm"
                  >
                    <p className="text-navy">{n.note}</p>
                    <p className="mt-1 text-[11px] text-muted-slate">
                      {authorProfile?.full_name ?? "Staff"} ·{" "}
                      {new Date(n.created_at).toLocaleString("en-IN")}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>

          {session.profile.role === "admin" && contact?.id ? (
            <form
              action={deleteContactDataAction}
              className="rounded-2xl border border-red-400/50 bg-red-500/10 p-5"
            >
              <input type="hidden" name="contactId" value={contact.id} />
              <input type="hidden" name="leadId" value={lead.id} />
              <p className="text-xs text-red-200">
                DPDP Deletion: permanently delete this contact, messages, and
                associated leads (audit logged).
              </p>
              <button
                type="submit"
                className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-xl bg-red-700 px-4 text-xs font-semibold text-white hover:bg-red-800 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete Customer Data</span>
              </button>
            </form>
          ) : null}
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-gold/25 bg-surface p-6 shadow-gold-soft">
            <h2 className="font-heading text-lg font-bold text-navy">
              WhatsApp Chat History (Read-Only, Redacted)
            </h2>
            <div className="mt-4 max-h-[640px] space-y-3 overflow-y-auto pr-1">
              {(messages ?? []).length === 0 ? (
                <p className="text-sm text-muted-slate">No chat history.</p>
              ) : (
                (messages ?? []).map((m) => (
                  <div
                    key={m.id}
                    className={cn(
                      "max-w-[85%] rounded-2xl px-4 py-3 text-sm",
                      m.direction === "in"
                        ? "bg-warm-white border border-gold/25 text-navy"
                        : "ml-auto bg-green-light border border-green/25 text-navy"
                    )}
                  >
                    <p className="whitespace-pre-wrap break-words">{m.body}</p>
                    <p className="mt-1 text-[10px] text-muted-slate">
                      {m.direction === "in" ? "Customer" : "Bot"} ·{" "}
                      {new Date(m.created_at).toLocaleString("en-IN")}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
