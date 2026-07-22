import { apiContext, json, safeFailure } from "@/lib/api";
export async function GET() { const context = await apiContext("entitlements", false); if ("error" in context) return context.error; try { const { data, error } = await context.supabase.rpc("get_my_entitlements"); if (error) throw error; return json(data); } catch (error) { return safeFailure(error, context.requestId); } }
