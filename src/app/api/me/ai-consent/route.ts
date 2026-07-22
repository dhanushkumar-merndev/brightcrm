import { z } from "zod";
import { apiContext, apiError, json, parseBody, safeFailure } from "@/lib/api";
import { createServiceSupabaseClient } from "@/infrastructure/supabase/server";

const consentSchema = z.object({ enabled: z.boolean() }).strict();

export async function GET() {
  const context = await apiContext("ai_consent_read", false);
  if ("error" in context) return context.error;
  try {
    const { data, error } = await context.supabase
      .from("profiles")
      .select("ai_mapping_consent,ai_mapping_consent_decided_at")
      .eq("id", context.user.id)
      .single();
    if (error) throw error;
    return json({
      enabled: data.ai_mapping_consent,
      decidedAt: data.ai_mapping_consent_decided_at,
    });
  } catch (error) {
    return safeFailure(error, context.requestId);
  }
}

export async function POST(request: Request) {
  const context = await apiContext("ai_consent_write");
  if ("error" in context) return context.error;
  const service = createServiceSupabaseClient();
  if (!service) return apiError(503, "SERVICE_NOT_CONFIGURED", "Account preferences are unavailable.", context.requestId);
  try {
    const input = await parseBody(request, consentSchema);
    const { error } = await service
      .from("profiles")
      .update({
        ai_mapping_consent: input.enabled,
        ai_mapping_consent_decided_at: new Date().toISOString(),
        ai_mapping_consent_version: 1,
      })
      .eq("id", context.user.id);
    if (error) throw error;
    return json({ enabled: input.enabled });
  } catch (error) {
    return safeFailure(error, context.requestId);
  }
}
