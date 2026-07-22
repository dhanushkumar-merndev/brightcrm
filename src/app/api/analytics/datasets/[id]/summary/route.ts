import { z } from "zod";
import { apiContext, json, safeFailure } from "@/lib/api";
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) { const context = await apiContext("analytics_summary", false); if ("error" in context) return context.error; try { const { id } = await params; z.string().uuid().parse(id); const { data, error } = await context.supabase.rpc("analytics_dataset_summary", { p_dataset_id: id }); if (error) throw error; return json({ summary: data }); } catch (error) { return safeFailure(error, context.requestId); } }
