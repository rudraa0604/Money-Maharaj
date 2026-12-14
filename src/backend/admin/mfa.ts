import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

export interface PreparedAdminMfa {
  mode: "setup" | "verify";
  factorId: string;
  qrCode?: string;
  secret?: string;
}

/**
 * Resolves the verified TOTP factor or cleans stale unverified factors and
 * enrolls a fresh TOTP QR code using the server session (compatible with httpOnly cookies).
 */
export async function prepareAdminMfa(
  supabase: SupabaseClient
): Promise<PreparedAdminMfa> {
  const { data: factorsData, error: listErr } =
    await supabase.auth.mfa.listFactors();
  if (listErr) {
    throw new Error(listErr.message);
  }

  const totpFactors = factorsData?.totp ?? [];
  const verified = totpFactors.find((f) => f.status === "verified");
  if (verified) {
    return {
      mode: "verify",
      factorId: verified.id,
    };
  }

  for (const stale of totpFactors) {
    await supabase.auth.mfa.unenroll({ factorId: stale.id });
  }

  const { data: enrolled, error: enrollErr } =
    await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "Money Maharaj Authenticator",
    });

  if (enrollErr || !enrolled) {
    throw new Error(enrollErr?.message ?? "MFA enrollment failed");
  }

  return {
    mode: "setup",
    factorId: enrolled.id,
    qrCode: enrolled.totp.qr_code,
    secret: enrolled.totp.secret,
  };
}
