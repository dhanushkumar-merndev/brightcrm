import { z } from "zod";
import { analyticsBatchSchema } from "@/domain/analytics/schema";
import { apiContext, json, parseBody, safeFailure } from "@/lib/api";
import { requireIdempotency } from "@/lib/idempotency";
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) { const context = await apiContext("analytics_batch"); if ("error" in context) return context.error; const idempotency = requireIdempotency(request, context.requestId); if ("error" in idempotency) return idempotency.error; try { const { id } = await params; z.string().uuid().parse(id); const input = await parseBody(request, analyticsBatchSchema); const { data, error } = await context.supabase.rpc("append_analytics_batch", { p_dataset_id: id, p_batch_index: input.batchIndex, p_rows: input.rows, p_idempotency_key: idempotency.key }); if (error) throw error; return json({ batch: data }, 201); } catch (error) { return safeFailure(error, context.requestId); } }
