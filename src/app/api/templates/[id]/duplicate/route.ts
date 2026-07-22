import { z } from "zod";
import { apiContext, json, parseBody, safeFailure } from "@/lib/api";
const schema = z.object({ name: z.string().trim().min(1).max(80) }).strict();
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) { const context = await apiContext("template_duplicate"); if ("error" in context) return context.error; try { const { id } = await params; z.string().uuid().parse(id); const input = await parseBody(request, schema); const { data, error } = await context.supabase.rpc("duplicate_template", { p_template_id: id, p_name: input.name }); if (error) throw error; return json({ template: data }, 201); } catch (error) { return safeFailure(error, context.requestId); } }
