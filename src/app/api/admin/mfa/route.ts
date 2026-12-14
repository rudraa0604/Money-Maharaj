import { NextResponse } from "next/server";
import { z } from "zod";
import { verifySameOriginRequest } from "@/backend/admin/csrf";
import { prepareAdminMfa } from "@/backend/admin/mfa";
import { createUserServerClient } from "@/backend/db/supabase/user";
import { checkRateLimit } from "@/backend/services/ratelimit";

const verifySchema = z
  .object({
    factorId: z.string().trim().min(1).max(128),
    code: z
      .string()
      .trim()
      .regex(/^\d{6}$/),
  })
  .strict();

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() ?? "unknown";
  return request.headers.get("x-real-ip")?.trim() ?? "unknown";
}

export async function GET() {
  try {
    const supabase = await createUserServerClient();
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser();
    if (userErr || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_active")
      .eq("id", user.id)
      .maybeSingle();
    if (!profile || !profile.is_active) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const prepared = await prepareAdminMfa(supabase);
    return NextResponse.json(
      { ok: true, ...prepared },
      { headers: { "X-Robots-Tag": "noindex, nofollow" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to initialize authenticator setup" },
      { status: 500 }
    );
  }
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

    const parsed = verifySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid 6-digit authenticator code." },
        { status: 400 }
      );
    }

    const ip = getClientIp(request);
    const rate = await checkRateLimit({
      namespace: "admin_mfa",
      identifier: ip,
      limit: 12,
      windowSeconds: 900,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many attempts. Please wait 15 minutes." },
        { status: 429 }
      );
    }

    const supabase = await createUserServerClient();
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser();
    if (userErr || !user) {
      return NextResponse.json({ error: "Session expired" }, { status: 401 });
    }

    const { error: verifyErr } = await supabase.auth.mfa.challengeAndVerify({
      factorId: parsed.data.factorId,
      code: parsed.data.code,
    });

    if (verifyErr) {
      return NextResponse.json(
        { error: "Invalid authenticator code. Please try again." },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { ok: true },
      { headers: { "X-Robots-Tag": "noindex, nofollow" } }
    );
  } catch {
    return NextResponse.json(
      { error: "MFA verification failed" },
      { status: 500 }
    );
  }
}
