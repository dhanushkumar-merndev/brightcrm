import type { TemplateColumn } from "@/domain/templates/schema";
import { formatCell, type FormattingContext } from "@/domain/templates/formatting";
import { normalizeHeader } from "@/lib/masking";

export type ProcessingStatus = "idle" | "inspecting" | "ready" | "mapping" | "processing" | "checkpointing" | "paused" | "reviewing" | "reserving_export" | "exporting" | "completed" | "cancelled" | "failed";
export type RowCategory = "good" | "missing" | "skipped" | "duplicate";
export type SourceRow = Record<string, unknown>;
export interface ColumnMapping { source: string; destination: string; }
export interface ProcessedRow { values: Record<string, string>; category: RowCategory; missingFields: string[]; duplicateKey?: string; }

export const ALLOWED_TRANSITIONS: Record<ProcessingStatus, readonly ProcessingStatus[]> = {
  idle: ["inspecting", "cancelled"], inspecting: ["ready", "failed", "cancelled"], ready: ["mapping", "cancelled"], mapping: ["processing", "cancelled", "failed"], processing: ["checkpointing", "paused", "reviewing", "cancelled", "failed"], checkpointing: ["processing", "paused", "failed"], paused: ["processing", "cancelled"], reviewing: ["reserving_export", "completed", "cancelled"], reserving_export: ["exporting", "reviewing", "failed"], exporting: ["completed", "failed", "cancelled"], completed: [], cancelled: [], failed: ["inspecting", "processing", "cancelled"],
};

export function transition(current: ProcessingStatus, next: ProcessingStatus): ProcessingStatus {
  if (!ALLOWED_TRANSITIONS[current].includes(next)) throw new Error(`Invalid processing transition: ${current} -> ${next}`);
  return next;
}

export function deterministicMappings(headers: readonly string[], columns: readonly TemplateColumn[]): ColumnMapping[] {
  const candidates = columns.flatMap((column) => [column.label, column.key, ...column.aliases].map((alias) => [normalizeHeader(alias), column.key] as const));
  const lookup = new Map(candidates);
  return headers.flatMap((header) => {
    const destination = lookup.get(normalizeHeader(header));
    return destination ? [{ source: header, destination }] : [];
  });
}

export function normalizeEmail(value: string): string | null {
  const normalized = value.trim().toLocaleLowerCase("en-IN");
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) ? normalized : null;
}

export function normalizeIndiaPhone(value: string): string | null {
  let digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : null;
}

export function isValidCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function isBlankRow(row: SourceRow): boolean {
  return Object.values(row).every((value) => value == null || String(value).trim() === "");
}

export function processRow(row: SourceRow, mappings: readonly ColumnMapping[], columns: readonly TemplateColumn[], seen: Set<string>, dedupeKeys: readonly string[], context: FormattingContext = {}): ProcessedRow {
  if (isBlankRow(row)) return { values: {}, category: "skipped", missingFields: [] };
  const values: Record<string, string> = {};
  for (const column of [...columns].sort((a, b) => a.position - b.position)) {
    const mapping = mappings.find((item) => item.destination === column.key);
    const raw = mapping ? row[mapping.source] : undefined;
    let value = formatCell(raw as string | number | boolean | Date | null | undefined, column.formattingCodes, context).value.trim().replace(/\s+/g, " ");
    if (column.type === "email" && value) value = normalizeEmail(value) ?? "";
    if (column.type === "phone" && value) value = normalizeIndiaPhone(value) ?? "";
    if (column.type === "date" && value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !isValidCalendarDate(value)) value = "";
    values[column.key] = value;
  }
  const missingFields = columns.filter((column) => column.required && !values[column.key]).map((column) => column.key);
  if (missingFields.length) return { values, category: "missing", missingFields };
  const duplicateKey = dedupeKeys.map((key) => values[key]?.toLocaleLowerCase("en-IN") ?? "").join("\u001f");
  if (dedupeKeys.length && duplicateKey.replaceAll("\u001f", "")) {
    if (seen.has(duplicateKey)) return { values, category: "duplicate", missingFields, duplicateKey };
    seen.add(duplicateKey);
  }
  return { values, category: "good", missingFields, ...(duplicateKey ? { duplicateKey } : {}) };
}

export function classifyRows(rows: readonly SourceRow[], mappings: readonly ColumnMapping[], columns: readonly TemplateColumn[], dedupeKeys: readonly string[], context: FormattingContext = {}) {
  const seen = new Set<string>();
  return rows.map((row) => processRow(row, mappings, columns, seen, dedupeKeys, context));
}
