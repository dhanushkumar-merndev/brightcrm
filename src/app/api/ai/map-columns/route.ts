import { apiContext, apiError, json, parseBody, safeFailure } from "@/lib/api";
import { aiMappingRequestSchema } from "@/domain/processing/ai-schema";
import { suggestMappings } from "@/application/services/ai-mapping";
import { DeterministicMappingProvider } from "@/infrastructure/ai/deterministic-provider";
import { GroqMappingProvider } from "@/infrastructure/ai/groq-provider";
import { getServerEnv } from "@/config/env";

export async function POST(request: Request) {
  const context = await apiContext("ai_mapping");
  if ("error" in context) return context.error;
  try {
    const input = await parseBody(request, aiMappingRequestSchema);
    const { data: consent, error: consentError } = await context.supabase
      .from("profiles")
      .select("ai_mapping_consent")
      .eq("id", context.user.id)
      .single();
    if (consentError) throw consentError;
    if (!consent.ai_mapping_consent) {
      return apiError(403, "AI_CONSENT_REQUIRED", "Enable masked AI mapping in your account settings first.", context.requestId);
    }
    const apiKey = getServerEnv().AI_PROVIDER_API_KEY;
    if (apiKey) {
      try {
        const suggestions = await suggestMappings(new GroqMappingProvider(apiKey), input);
        return json({ suggestions, mode: "groq_masked", manualMappingAvailable: true });
      } catch {
        // Provider errors are intentionally not logged because request metadata
        // contains private schema information, even though samples are masked.
      }
    }
    const suggestions = await suggestMappings(new DeterministicMappingProvider(), input);
    return json({ suggestions, mode: "safe_deterministic_fallback", manualMappingAvailable: true });
  } catch (error) {
    return safeFailure(error, context.requestId);
  }
}
