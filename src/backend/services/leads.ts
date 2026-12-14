import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { LeadIntent, LeadService, PreferredTime } from "@/backend/db/supabase/types";

export interface SaveWhatsAppLeadInput {
  contactId: string;
  service: LeadService;
  intent: LeadIntent;
  name: string;
  city: string;
  preferredTime: PreferredTime;
  now?: Date;
}

/**
 * Saves or deduplicates a WhatsApp lead.
 * Rule: if the same contact submits the same service within 24 hours,
 * update the existing lead and append a concise timestamped note instead of
 * creating a duplicate row.
 */
export async function upsertWhatsAppLead(
  supabase: SupabaseClient,
  input: SaveWhatsAppLeadInput
): Promise<{ leadId: string; deduplicated: boolean }> {
  const now = input.now ?? new Date();
  const cutoffIso = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();

  const { data: existing, error: lookupError } = await supabase
    .from("leads")
    .select("id, note")
    .eq("contact_id", input.contactId)
    .eq("service", input.service)
    .gte("created_at", cutoffIso)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (lookupError) {
    throw new Error(`Lead lookup failed: ${lookupError.message}`);
  }

  if (existing) {
    const appendLine = `Follow-up via WhatsApp (${now.toISOString()}): intent=${input.intent}, time=${input.preferredTime}`;
    const mergedNote = existing.note
      ? `${existing.note}\n${appendLine}`.slice(-500)
      : appendLine.slice(0, 500);

    const { error: updateError } = await supabase
      .from("leads")
      .update({
        intent: input.intent,
        name: input.name,
        city: input.city,
        preferred_time: input.preferredTime,
        note: mergedNote,
      })
      .eq("id", existing.id);

    if (updateError) {
      throw new Error(`Lead update failed: ${updateError.message}`);
    }

    return { leadId: existing.id as string, deduplicated: true };
  }

  const { data: created, error: insertError } = await supabase
    .from("leads")
    .insert({
      contact_id: input.contactId,
      service: input.service,
      intent: input.intent,
      name: input.name,
      city: input.city,
      preferred_time: input.preferredTime,
      status: "new",
      source: "whatsapp",
    })
    .select("id")
    .single();

  if (insertError || !created) {
    throw new Error(`Lead insert failed: ${insertError?.message ?? "unknown"}`);
  }

  return { leadId: created.id as string, deduplicated: false };
}

export async function appendMediaNoteToLatestLead(
  supabase: SupabaseClient,
  contactId: string,
  msgType: string
): Promise<void> {
  const { data: latest } = await supabase
    .from("leads")
    .select("id, note")
    .eq("contact_id", contactId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!latest) return;

  const line = `Customer sent a ${msgType} on WhatsApp (${new Date().toISOString()}).`;
  const merged = latest.note ? `${latest.note}\n${line}`.slice(-500) : line;

  await supabase.from("leads").update({ note: merged }).eq("id", latest.id);
}
