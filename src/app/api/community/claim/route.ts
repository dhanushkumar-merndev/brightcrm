import { z } from "zod";
import { apiContext, json, parseBody, safeFailure } from "@/lib/api";
import { requireIdempotency } from "@/lib/idempotency";
const schema = z.object({ supporterDeclaration: z.literal(true) }).strict();
export async function POST(request: Request) { const context = await apiContext("community_claim"); if ("error" in context) return context.error; const idempotency = requireIdempotency(request, context.requestId); if ("error" in idempotency) return idempotency.error; try { await parseBody(request, schema); const { data, error } = await context.supabase.rpc("claim_community_boost", { p_idempotency_key: idempotency.key }); if (error) throw error; return json(data, 201); } catch (error) { return safeFailure(error, context.requestId); } }
