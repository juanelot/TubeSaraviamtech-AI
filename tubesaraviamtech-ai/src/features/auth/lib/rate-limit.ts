import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const UPSTASH_URL = process.env.UPSTASH_REDIS_REST_URL;
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

// Only initialize Upstash when credentials are available (not needed in dev without Redis)
const getRedis = () => {
  if (!UPSTASH_URL || !UPSTASH_TOKEN) return null;
  return new Redis({ url: UPSTASH_URL, token: UPSTASH_TOKEN });
};

const getRatelimiter = () => {
  const redis = getRedis();
  if (!redis) return null;
  return new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, "60 s"),
    analytics: false,
  });
};

export async function checkRateLimit(identifier: string): Promise<{
  success: boolean;
  retryAfter?: number;
}> {
  const ratelimiter = getRatelimiter();
  if (!ratelimiter) {
    // No Redis configured — allow all requests in development
    return { success: true };
  }

  const result = await ratelimiter.limit(identifier);
  if (!result.success) {
    const retryAfter = Math.ceil((result.reset - Date.now()) / 1000);
    return { success: false, retryAfter };
  }

  return { success: true };
}
