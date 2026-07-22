import { PROCESSING_SAFETY } from "@/config/processing-safety";
import { maskSample, normalizeHeader } from "@/lib/masking";

export type InferredPrimitiveType = "text" | "number" | "boolean" | "date";

export interface SafeAiColumnMetadata {
  header: string;
  inferredType: InferredPrimitiveType;
  samples: string[];
}

export interface SafeInspectionMetadata {
  headers: string[];
  aiColumns: SafeAiColumnMetadata[];
}

function inferType(patterns: readonly string[]): InferredPrimitiveType {
  const meaningful = patterns.filter((pattern) => pattern !== "BLANK");
  if (meaningful.length > 0 && meaningful.every((pattern) => pattern.startsWith("NUMBER_"))) return "number";
  if (meaningful.length > 0 && meaningful.every((pattern) => pattern === "BOOLEAN_TEXT")) return "boolean";
  if (meaningful.length > 0 && meaningful.every((pattern) => pattern === "DATE_ISO")) return "date";
  return "text";
}

export function buildSafeInspectionMetadata(
  headerRow: readonly unknown[],
  dataRows: readonly (readonly unknown[])[],
): SafeInspectionMetadata {
  const entries = headerRow
    .map((value, index) => ({ header: String(value ?? "").trim(), index }))
    .filter(({ header }) => header.length > 0)
    .slice(0, PROCESSING_SAFETY.maxAiColumns);

  const seenNormalizedHeaders = new Set<string>();
  const aiColumns = entries.flatMap(({ header, index }) => {
    const normalized = normalizeHeader(header);
    if (!normalized || seenNormalizedHeaders.has(normalized)) return [];
    seenNormalizedHeaders.add(normalized);

    const patterns = Array.from(
      new Set(dataRows.slice(0, 5).map((row) => maskSample(row[index]))),
    ).slice(0, PROCESSING_SAFETY.maxAiSamplesPerColumn);

    return [{ header: normalized, inferredType: inferType(patterns), samples: patterns }];
  });

  return { headers: entries.map(({ header }) => header), aiColumns };
}
