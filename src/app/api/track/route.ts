import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getServerEnv } from "@/backend/config/env";
import { appendLocalEvent, getLocalAnalyticsSalt } from "@/backend/db/local-db";
import { checkRateLimit } from "@/backend/services/ratelimit";
import { createServiceRoleClient } from "@/backend/db/supabase/server";
import {
  computeVisitorHash,
  isBotUserAgent,
  trackPayloadSchema,
} from "@/backend/services/track";

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() ?? "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() ?? "unknown";
}

export async function POST(request: Request) {
  try {
    const contentLength = Number(request.headers.get("content-length") ?? "0");
    if (contentLength > 2048) {
      return NextResponse.json({ error: "Payload too large" }, { status: 413 });
    }

    const userAgent = request.headers.get("user-agent") ?? "";
    if (isBotUserAgent(userAgent)) {
      return NextResponse.json({ ignored: true }, { status: 202 });
    }

    const rawText = await request.text();
    if (rawText.length > 2048) {
      return NextResponse.json({ error: "Payload too large" }, { status: 413 });
    }

    let json: unknown;
    try {
      json = JSON.parse(rawText);
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const parsed = trackPayloadSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const ip = getClientIp(request);
    const rate = await checkRateLimit({
      namespace: "track",
      identifier: ip,
      limit: 180,
      windowSeconds: 60,
    });
    if (!rate.allowed) {
      return NextResponse.json({ error: "Rate limited" }, { status: 429 });
    }

    const env = getServerEnv();
    if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
      const localSalt = env.ANALYTICS_SALT ?? getLocalAnalyticsSalt();
      const visitorHash = computeVisitorHash({
        ip,
        userAgent,
        salt: localSalt,
      });
      appendLocalEvent({
        event_type: parsed.data.type,
        path: parsed.data.path,
        service: parsed.data.service ?? null,
        locale: parsed.data.locale,
        visitor_hash: visitorHash,
      });
      return NextResponse.json(
        { ok: true, stored: true, storage: "local" },
        { status: 200 }
      );
    }

    const analyticsSalt =
      env.ANALYTICS_SALT ??
      createHash("sha256")
        .update(`${env.SUPABASE_SERVICE_ROLE_KEY}|mm-analytics`)
        .digest("hex");

    const visitorHash = computeVisitorHash({
      ip,
      userAgent,
      salt: analyticsSalt,
    });

    const supabase = createServiceRoleClient();
    const { error } = await supabase.from("events").insert({
      event_type: parsed.data.type,
      path: parsed.data.path,
      service: parsed.data.service ?? null,
      locale: parsed.data.locale,
      visitor_hash: visitorHash,
    });

    if (error) {
      return NextResponse.json({ ok: false }, { status: 500 });
    }

    return NextResponse.json({ ok: true, stored: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Track failed" }, { status: 500 });
  }
}
