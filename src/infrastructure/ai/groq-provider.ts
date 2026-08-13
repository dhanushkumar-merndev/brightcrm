import { z } from "zod";
import type { AiMappingProvider } from "@/application/ports";
import type { AiMappingRequest } from "@/application/services/ai-mapping";
import { aiSuggestionSchema } from "@/domain/processing/ai-schema";

const responseEnvelopeSchema = z.object({
  choices: z.array(z.object({
    message: z.object({ content: z.string() }),
  })).min(1),
});

const providerOutputSchema = z.object({
  suggestions: z.array(aiSuggestionSchema),
}).strict();

export class GroqMappingProvider implements AiMappingProvider {
  constructor(private readonly apiKey: string) {}

  async suggest(request: AiMappingRequest, signal: AbortSignal) {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b",
        messages: [
          {
            role: "system",
            content: "Map normalized spreadsheet column metadata to destination template fields using the header, inferred primitive type, masked sample patterns, and destination labels. Input contains masked patterns only, never raw values. Use each source and destination at most once. Destination key source means lead platform or channel, for example Instagram, FB, website, referral, or Google Ads; do not map campaign or ad name columns to source unless a campaign destination field exists. Omit mappings that are not plausible. Set manualReview to true whenever confidence is below 0.85. Return only the requested JSON schema.",
          },
          { role: "user", content: JSON.stringify(request) },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "bright_crm_column_mappings",
            strict: true,
            schema: {
              type: "object",
              additionalProperties: false,
              properties: {
                suggestions: {
                  type: "array",
                  items: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      sourceHeader: { type: "string" },
                      destinationKey: { type: "string" },
                      confidence: { type: "number" },
                      manualReview: { type: "boolean" },
                    },
                    required: ["sourceHeader", "destinationKey", "confidence", "manualReview"],
                  },
                },
              },
              required: ["suggestions"],
            },
          },
        },
        temperature: 0,
        store: false,
      }),
      signal,
    });

    if (!response.ok) throw new Error("AI_PROVIDER_UNAVAILABLE");
    const envelope = responseEnvelopeSchema.parse(await response.json());
    const output = providerOutputSchema.parse(JSON.parse(envelope.choices[0].message.content));
    return output.suggestions;
  }
}
