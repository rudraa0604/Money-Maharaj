import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/backend/services/ratelimit";
import { verifySameOriginRequest } from "@/backend/admin/csrf";
import { prepareAdminMfa } from "@/backend/admin/mfa";
import { createUserServerClient } from "@/backend/db/supabase/user";

const loginSchema = z
  .object({
    email: z.string().email().max(200),
    password: z.string().min(6).max(200),
  })
  .strict();

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() ?? "unknown";
  return request.headers.get("x-real-ip")?.trim() ?? "unknown";
}

export async function POST(request: Request) {
  try {
    if (!(await verifySameOriginRequest(request))) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    let json: unknown;
    try {
      json = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const parsed = loginSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 400 });
    }

    const ip = getClientIp(request);
    const rate = await checkRateLimit({
      namespace: "admin_login",
      identifier: `${ip}:${parsed.data.email.toLowerCase()}`,
      limit: 8,
      windowSeconds: 900,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait 15 minutes." },
        { status: 429 }
      );
    }

    const supabase = await createUserServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_active")
      .eq("id", data.user.id)
      .maybeSingle();

    if (!profile || !profile.is_active) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: "Account inactive or unauthorized" },
        { status: 403 }
      );
    }

    const { data: aal } =
      await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    const mfaState =
      profile.role === "admin" && aal?.currentLevel !== "aal2"
        ? aal?.nextLevel === "aal2"
          ? "verify"
          : "setup"
        : "ok";

    let mfaPayload: {
      factorId?: string;
      qrCode?: string;
      secret?: string;
    } = {};

    if (mfaState === "setup" || mfaState === "verify") {
      const prepared = await prepareAdminMfa(supabase);
      mfaPayload = {
        factorId: prepared.factorId,
        qrCode: prepared.qrCode,
        secret: prepared.secret,
      };
      return NextResponse.json({
        ok: true,
        role: profile.role,
        mfaState: prepared.mode,
        ...mfaPayload,
      });
    }

    return NextResponse.json({
      ok: true,
      role: profile.role,
      mfaState,
    });
  } catch {
    return NextResponse.json(
      { error: "Authentication service unavailable" },
      { status: 500 }
    );
  }
}
