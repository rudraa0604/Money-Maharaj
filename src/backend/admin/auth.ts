import "server-only";
import { redirect } from "next/navigation";
import { createUserServerClient } from "@/backend/db/supabase/user";
import { createServiceRoleClient } from "@/backend/db/supabase/server";
import type { DatabaseProfile, ProfileRole } from "@/backend/db/supabase/types";

export interface AdminSession {
  userId: string;
  email: string;
  profile: DatabaseProfile;
  aal: "aal1" | "aal2";
}

export async function getAdminSessionContext(): Promise<{
  session: AdminSession | null;
  reason?: "unauthenticated" | "inactive" | "mfa_setup_required" | "mfa_verify_required" | "not_configured";
}> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return { session: null, reason: "not_configured" };
  }

  const supabase = await createUserServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { session: null, reason: "unauthenticated" };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, role, is_active, created_at")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile || !profile.is_active) {
    return { session: null, reason: "inactive" };
  }

  const typedProfile = profile as DatabaseProfile;

  const { data: aalData } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const currentLevel = (aalData?.currentLevel ?? "aal1") as "aal1" | "aal2";
  const nextLevel = (aalData?.nextLevel ?? "aal1") as "aal1" | "aal2";

  if (typedProfile.role === "admin" && currentLevel !== "aal2") {
    if (nextLevel === "aal2") {
      return { session: null, reason: "mfa_verify_required" };
    }
    return { session: null, reason: "mfa_setup_required" };
  }

  return {
    session: {
      userId: user.id,
      email: user.email ?? "",
      profile: typedProfile,
      aal: currentLevel,
    },
  };
}

export async function requireAdminSession(options?: {
  requiredRole?: ProfileRole;
}): Promise<AdminSession> {
  const { session, reason } = await getAdminSessionContext();

  if (!session) {
    if (reason === "mfa_setup_required") {
      redirect("/admin/login?mfa=setup");
    }
    if (reason === "mfa_verify_required") {
      redirect("/admin/login?mfa=verify");
    }
    redirect("/admin/login");
  }

  if (
    options?.requiredRole === "admin" &&
    session.profile.role !== "admin"
  ) {
    redirect("/admin");
  }

  return session;
}

export async function requireAdminApiSession(options?: {
  requiredRole?: ProfileRole;
}): Promise<{ session: AdminSession | null; status: number }> {
  const { session } = await getAdminSessionContext();
  if (!session) {
    return { session: null, status: 401 };
  }
  if (
    options?.requiredRole === "admin" &&
    session.profile.role !== "admin"
  ) {
    return { session: null, status: 403 };
  }
  return { session, status: 200 };
}

export async function writeAuditLog(params: {
  actor: string;
  action: string;
  entity: string;
  entityId?: string | null;
  meta?: Record<string, unknown>;
}): Promise<void> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return;
  const service = createServiceRoleClient();
  await service.from("audit_log").insert({
    actor: params.actor,
    action: params.action,
    entity: params.entity,
    entity_id: params.entityId ?? null,
    meta: params.meta ?? {},
  });
}
