"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdminSession, writeAuditLog } from "@/backend/admin/auth";
import { verifySameOriginRequest } from "@/backend/admin/csrf";
import { createUserServerClient } from "@/backend/db/supabase/user";
import { createServiceRoleClient } from "@/backend/db/supabase/server";

const updateLeadSchema = z.object({
  leadId: z.string().uuid(),
  status: z.enum(["new", "contacted", "in_progress", "converted", "closed"]),
  assignedTo: z.string().uuid().or(z.literal("")),
});

const addNoteSchema = z.object({
  leadId: z.string().uuid(),
  note: z.string().trim().min(1).max(1000),
});

const createStaffSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(12).max(128),
  fullName: z.string().trim().min(2).max(100),
  role: z.enum(["admin", "staff"]),
});

const toggleStaffSchema = z.object({
  profileId: z.string().uuid(),
  isActive: z.enum(["true", "false"]),
  role: z.enum(["admin", "staff"]),
});

const deleteContactSchema = z.object({
  contactId: z.string().uuid(),
  leadId: z.string().uuid(),
});

export async function updateLeadAction(formData: FormData) {
  if (!(await verifySameOriginRequest())) {
    throw new Error("Invalid request origin");
  }
  const session = await requireAdminSession();

  const parsed = updateLeadSchema.safeParse({
    leadId: formData.get("leadId"),
    status: formData.get("status"),
    assignedTo: formData.get("assignedTo") ?? "",
  });
  if (!parsed.success) {
    throw new Error("Invalid lead update");
  }

  const supabase = await createUserServerClient();
  const { data: existing } = await supabase
    .from("leads")
    .select("first_contacted_at, status")
    .eq("id", parsed.data.leadId)
    .single();

  const shouldSetFirstContacted =
    !existing?.first_contacted_at && parsed.data.status !== "new";

  const { error } = await supabase
    .from("leads")
    .update({
      status: parsed.data.status,
      assigned_to: parsed.data.assignedTo || null,
      ...(shouldSetFirstContacted
        ? { first_contacted_at: new Date().toISOString() }
        : {}),
    })
    .eq("id", parsed.data.leadId);

  if (error) {
    throw new Error("Failed to update lead");
  }

  await writeAuditLog({
    actor: session.userId,
    action: "update_lead",
    entity: "leads",
    entityId: parsed.data.leadId,
    meta: {
      status: parsed.data.status,
      assignedTo: parsed.data.assignedTo || null,
    },
  });

  revalidatePath(`/admin/leads/${parsed.data.leadId}`);
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}

export async function addLeadNoteAction(formData: FormData) {
  if (!(await verifySameOriginRequest())) {
    throw new Error("Invalid request origin");
  }
  const session = await requireAdminSession();

  const parsed = addNoteSchema.safeParse({
    leadId: formData.get("leadId"),
    note: formData.get("note"),
  });
  if (!parsed.success) {
    throw new Error("Invalid note");
  }

  const supabase = await createUserServerClient();
  const { error } = await supabase.from("lead_notes").insert({
    lead_id: parsed.data.leadId,
    author: session.userId,
    note: parsed.data.note,
  });

  if (error) {
    throw new Error("Failed to add note");
  }

  await writeAuditLog({
    actor: session.userId,
    action: "add_lead_note",
    entity: "lead_notes",
    entityId: parsed.data.leadId,
  });

  revalidatePath(`/admin/leads/${parsed.data.leadId}`);
}

export async function createStaffAction(formData: FormData) {
  if (!(await verifySameOriginRequest())) {
    throw new Error("Invalid request origin");
  }
  const session = await requireAdminSession({ requiredRole: "admin" });

  const parsed = createStaffSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    fullName: formData.get("fullName"),
    role: formData.get("role"),
  });
  if (!parsed.success) {
    throw new Error("Invalid staff details");
  }

  const service = createServiceRoleClient();
  const { data: created, error: authErr } = await service.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
  });

  if (authErr || !created.user) {
    throw new Error("Could not create staff user");
  }

  const { error: profileErr } = await service.from("profiles").insert({
    id: created.user.id,
    full_name: parsed.data.fullName,
    role: parsed.data.role,
    is_active: true,
  });

  if (profileErr) {
    throw new Error("Could not create staff profile");
  }

  await writeAuditLog({
    actor: session.userId,
    action: "create_staff",
    entity: "profiles",
    entityId: created.user.id,
    meta: { role: parsed.data.role },
  });

  revalidatePath("/admin/staff");
}

export async function toggleStaffAction(formData: FormData) {
  if (!(await verifySameOriginRequest())) {
    throw new Error("Invalid request origin");
  }
  const session = await requireAdminSession({ requiredRole: "admin" });

  const parsed = toggleStaffSchema.safeParse({
    profileId: formData.get("profileId"),
    isActive: formData.get("isActive"),
    role: formData.get("role"),
  });
  if (!parsed.success) {
    throw new Error("Invalid staff update");
  }

  const supabase = await createUserServerClient();
  const nextActive = parsed.data.isActive === "true";

  const { error } = await supabase
    .from("profiles")
    .update({
      is_active: nextActive,
      role: parsed.data.role,
    })
    .eq("id", parsed.data.profileId);

  if (error) {
    throw new Error("Failed to update staff profile");
  }

  await writeAuditLog({
    actor: session.userId,
    action: "update_staff",
    entity: "profiles",
    entityId: parsed.data.profileId,
    meta: { isActive: nextActive, role: parsed.data.role },
  });

  revalidatePath("/admin/staff");
}

export async function deleteContactDataAction(formData: FormData) {
  if (!(await verifySameOriginRequest())) {
    throw new Error("Invalid request origin");
  }
  const session = await requireAdminSession({ requiredRole: "admin" });

  const parsed = deleteContactSchema.safeParse({
    contactId: formData.get("contactId"),
    leadId: formData.get("leadId"),
  });
  if (!parsed.success) {
    throw new Error("Invalid delete request");
  }

  const supabase = await createUserServerClient();
  const { error } = await supabase
    .from("contacts")
    .delete()
    .eq("id", parsed.data.contactId);

  if (error) {
    throw new Error("Failed to delete contact data");
  }

  await writeAuditLog({
    actor: session.userId,
    action: "dpdp_delete_contact",
    entity: "contacts",
    entityId: parsed.data.contactId,
    meta: { leadId: parsed.data.leadId },
  });

  revalidatePath("/admin/leads");
  revalidatePath("/admin");
  redirect("/admin/leads");
}
