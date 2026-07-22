import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { createServerSupabaseClient } from "@/infrastructure/supabase/server";
import { UpstashRateLimitProvider } from "@/infrastructure/redis/rate-limit";

export interface ApiErrorBody { error: { code: string; message: string; requestId: string; fieldErrors?: Record<string, string[]> } }
export function apiError(status: number, code: string, message: string, requestId: string = randomUUID(), fieldErrors?: Record<string, string[]>) { return NextResponse.json<ApiErrorBody>({ error: { code, message, requestId, ...(fieldErrors ? { fieldErrors } : {}) } }, { status, headers: { "cache-control": "no-store" } }); }
export function safeFailure(error: unknown, requestId: string = randomUUID()) { if (error instanceof ZodError) return apiError(400, "VALIDATION_ERROR", "Check the submitted fields.", requestId, error.flatten().fieldErrors as Record<string, string[]>); return apiError(500, "INTERNAL_ERROR", "The request could not be completed safely.", requestId); }
export async function parseBody<T>(request: Request, schema: ZodType<T>) { return schema.parse(await request.json()); }
export async function apiContext(route: string, rateLimit = true) { const requestId = randomUUID(); const supabase = await createServerSupabaseClient(); if (!supabase) return { error: apiError(503, "SERVICE_NOT_CONFIGURED", "This service is not configured.", requestId) } as const; const { data: { user }, error } = await supabase.auth.getUser(); if (error || !user) return { error: apiError(401, "UNAUTHENTICATED", "Sign in to continue.", requestId) } as const; const userHash = createHash("sha256").update(user.id).digest("hex").slice(0, 24); if (rateLimit && !(await new UpstashRateLimitProvider().allow(`${route}:${userHash}`))) return { error: apiError(429, "RATE_LIMITED", "Too many requests. Please try again shortly.", requestId) } as const; return { requestId, supabase, user, userHash } as const; }
export function json<T>(data: T, status = 200) { return NextResponse.json(data, { status, headers: { "cache-control": "private, no-store", "x-content-type-options": "nosniff" } }); }
