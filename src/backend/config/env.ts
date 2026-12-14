import "server-only";
import { z } from "zod";

const serverEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  WHATSAPP_VERIFY_TOKEN: z.string().min(1).optional(),
  WHATSAPP_APP_SECRET: z.string().min(1).optional(),
  WHATSAPP_ACCESS_TOKEN: z.string().min(1).optional(),
  WHATSAPP_PHONE_NUMBER_ID: z.string().min(1).optional(),
  WHATSAPP_BUSINESS_ACCOUNT_ID: z.string().min(1).optional(),
  WHATSAPP_GRAPH_VERSION: z.string().regex(/^v\d+\.\d+$/).default("v21.0"),
  ANALYTICS_SALT: z.string().min(16).optional(),
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1).optional(),
  KV_REST_API_URL: z.string().url().optional(),
  KV_REST_API_TOKEN: z.string().min(1).optional(),
  RESEND_API_KEY: z.string().min(1).optional(),
  OWNER_ALERT_EMAIL: z.string().email().optional(),
  CRON_SECRET: z.string().min(16).optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

function normalizeEnv(): Record<string, string | undefined> {
  const normalized: Record<string, string | undefined> = {};
  for (const key of Object.keys(serverEnvSchema.shape)) {
    const val = process.env[key];
    normalized[key] = val && val.trim().length > 0 ? val.trim() : undefined;
  }
  return normalized;
}

export function getServerEnv(): ServerEnv {
  const parsed = serverEnvSchema.safeParse(normalizeEnv());
  if (!parsed.success) {
    const fields = parsed.error.issues.map((i) => i.path.join(".")).join(", ");
    throw new Error(`Invalid server environment configuration for: ${fields}`);
  }
  return parsed.data;
}

export function requireServerEnv<K extends keyof ServerEnv>(
  ...keys: K[]
): { [P in K]-?: NonNullable<ServerEnv[P]> } {
  const env = getServerEnv();
  const missing: string[] = [];
  const result: Partial<{ [P in K]: NonNullable<ServerEnv[P]> }> = {};
  for (const key of keys) {
    const value = env[key];
    if (!value) {
      missing.push(String(key));
    } else {
      result[key] = value as NonNullable<ServerEnv[K]>;
    }
  }
  if (missing.length > 0) {
    throw new Error(`Missing required server environment variables: ${missing.join(", ")}`);
  }
  return result as { [P in K]-?: NonNullable<ServerEnv[P]> };
}
