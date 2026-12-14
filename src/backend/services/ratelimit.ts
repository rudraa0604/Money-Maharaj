import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { getServerEnv } from "@/backend/config/env";

interface MemoryEntry {
  timestamps: number[];
}

const memoryBuckets = new Map<string, MemoryEntry>();
const MAX_BUCKETS = 5000;

let cachedRedis: Redis | null | undefined;
const cachedLimiters = new Map<string, Ratelimit>();

function getRedisClient(): Redis | null {
  if (cachedRedis !== undefined) return cachedRedis;
  const env = getServerEnv();
  const url = env.UPSTASH_REDIS_REST_URL ?? env.KV_REST_API_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN ?? env.KV_REST_API_TOKEN;
  if (url && token) {
    cachedRedis = new Redis({ url, token });
  } else {
    cachedRedis = null;
  }
  return cachedRedis;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
}

export async function checkRateLimit(params: {
  namespace: string;
  identifier: string;
  limit: number;
  windowSeconds: number;
}): Promise<RateLimitResult> {
  const redis = getRedisClient();

  if (redis) {
    const cacheKey = `${params.namespace}:${params.limit}:${params.windowSeconds}`;
    let limiter = cachedLimiters.get(cacheKey);
    if (!limiter) {
      limiter = new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(
          params.limit,
          `${params.windowSeconds} s`
        ),
        prefix: `mm:${params.namespace}`,
      });
      cachedLimiters.set(cacheKey, limiter);
    }

    const res = await limiter.limit(params.identifier);
    return {
      allowed: res.success,
      remaining: res.remaining,
    };
  }

  // Bounded in-memory sliding-window fallback when Upstash is not configured
  const now = Date.now();
  const windowMs = params.windowSeconds * 1000;
  const key = `${params.namespace}:${params.identifier}`;

  if (memoryBuckets.size >= MAX_BUCKETS && !memoryBuckets.has(key)) {
    const firstKey = memoryBuckets.keys().next().value;
    if (firstKey) memoryBuckets.delete(firstKey);
  }

  const entry = memoryBuckets.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((ts) => now - ts < windowMs);

  if (entry.timestamps.length >= params.limit) {
    memoryBuckets.set(key, entry);
    return { allowed: false, remaining: 0 };
  }

  entry.timestamps.push(now);
  memoryBuckets.set(key, entry);
  return {
    allowed: true,
    remaining: Math.max(0, params.limit - entry.timestamps.length),
  };
}
