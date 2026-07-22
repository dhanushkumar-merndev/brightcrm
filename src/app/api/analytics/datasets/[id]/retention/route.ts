import { z } from "zod";
import { retentionSchema } from "@/domain/analytics/schema";
import { apiContext, json, parseBody, safeFailure } from "@/lib/api";
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) { const context = await apiContext("analytics_retention"); if ("error" in context) return context.error; try { const { id } = await params; z.string().uuid().parse(id); const input = await parseBody(request, retentionSchema); const { data, error } = await context.supabase.rpc("update_analytics_retention", { p_dataset_id: id, p_retention_days: input.retentionDays }); if (error) throw error; return json({ dataset: data }); } catch (error) { return safeFailure(error, context.requestId); } }
