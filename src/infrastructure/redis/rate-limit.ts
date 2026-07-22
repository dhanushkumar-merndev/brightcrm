import "server-only";
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";
import type { RateLimitProvider } from "@/application/ports";
import { getServerEnv } from "@/config/env";
export class UpstashRateLimitProvider implements RateLimitProvider { private limiter?: Ratelimit; constructor() { const env = getServerEnv(); if (env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN) this.limiter = new Ratelimit({ redis: new Redis({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN }), limiter: Ratelimit.slidingWindow(30, "1 m"), prefix: `${process.env.NODE_ENV ?? "development"}:api` }); } async allow(key: string) { if (!this.limiter) return process.env.NODE_ENV !== "production"; return (await this.limiter.limit(key)).success; } }
