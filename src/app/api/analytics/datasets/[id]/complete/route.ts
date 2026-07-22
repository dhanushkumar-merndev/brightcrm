import { z } from "zod";
import { apiContext, json, safeFailure } from "@/lib/api";
import { requireIdempotency } from "@/lib/idempotency";
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) { const context = await apiContext("analytics_complete"); if ("error" in context) return context.error; const idempotency = requireIdempotency(request, context.requestId); if ("error" in idempotency) return idempotency.error; try { const { id } = await params; z.string().uuid().parse(id); const { data, error } = await context.supabase.rpc("complete_analytics_dataset", { p_dataset_id: id, p_idempotency_key: idempotency.key }); if (error) throw error; return json({ dataset: data }); } catch (error) { return safeFailure(error, context.requestId); } }
