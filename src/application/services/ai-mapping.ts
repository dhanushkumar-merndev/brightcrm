import type { z } from "zod";
import { aiMappingRequestSchema, validateAiSuggestions } from "@/domain/processing/ai-schema";
import type { AiMappingProvider } from "@/application/ports";

export type AiMappingRequest = z.infer<typeof aiMappingRequestSchema>;
export type AiMappingResult = ReturnType<typeof validateAiSuggestions>;

export async function suggestMappings(provider: AiMappingProvider, input: unknown) {
  const request = aiMappingRequestSchema.parse(input);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8_000);
  try {
    const response = await provider.suggest(request, controller.signal);
    return validateAiSuggestions(
      response,
      request.destinationFields.map((field) => field.key),
      0.72,
      request.columns.map((column) => column.header),
    );
  } finally {
    clearTimeout(timeout);
  }
}
