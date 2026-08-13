import { z } from "zod";
import { PROCESSING_SAFETY } from "@/config/processing-safety";
import { SAFE_SAMPLE_PATTERN } from "@/lib/masking";

const primitiveType = z.enum(["text", "number", "boolean", "date"]);
export const aiMappingRequestSchema = z.object({
  columns: z.array(z.object({
    header: z.string().trim().min(1).max(80).regex(/^[\p{L}\p{N} ]+$/u),
    inferredType: primitiveType,
    samples: z.array(z.string().regex(SAFE_SAMPLE_PATTERN)).max(PROCESSING_SAFETY.maxAiSamplesPerColumn),
    aliasHints: z.array(z.string().trim().min(1).max(80)).max(10),
  }).strict()).min(1).max(PROCESSING_SAFETY.maxAiColumns),
  destinationFields: z.array(z.object({
    key: z.string().regex(/^[a-z][a-z0-9_]*$/),
    label: z.string().trim().min(1).max(80),
    type: z.string().min(1),
    required: z.boolean(),
  }).strict()).min(1).max(PROCESSING_SAFETY.maxAiColumns),
}).strict();

export const aiSuggestionSchema = z.object({
  sourceHeader: z.string(),
  destinationKey: z.string(),
  confidence: z.number().min(0).max(1),
  manualReview: z.boolean(),
}).strict();

export function validateAiSuggestions(input: unknown, allowedDestinationKeys: readonly string[], threshold = 0.72, allowedSourceHeaders?: readonly string[]) {
  const suggestions = z.array(aiSuggestionSchema).parse(input);
  const seenDestinations = new Set<string>();
  const seenSources = new Set<string>();
  for (const item of suggestions) {
    if (allowedSourceHeaders && !allowedSourceHeaders.includes(item.sourceHeader)) throw new Error("Unknown source header");
    if (!allowedDestinationKeys.includes(item.destinationKey)) throw new Error("Unknown destination field");
    if (seenDestinations.has(item.destinationKey)) throw new Error("Duplicate destination mapping");
    if (seenSources.has(item.sourceHeader)) throw new Error("Duplicate source mapping");
    if (item.confidence < threshold && !item.manualReview) throw new Error("Low-confidence mapping requires manual review");
    seenDestinations.add(item.destinationKey);
    seenSources.add(item.sourceHeader);
  }
  return suggestions;
}
