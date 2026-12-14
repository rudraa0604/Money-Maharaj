import { NextResponse } from "next/server";
import { verifySameOriginRequest } from "@/backend/admin/csrf";
import { createUserServerClient } from "@/backend/db/supabase/user";

export async function POST(request: Request) {
  try {
    if (!(await verifySameOriginRequest(request))) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      const supabase = await createUserServerClient();
      await supabase.auth.signOut();
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
