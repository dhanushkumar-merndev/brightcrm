import { z } from "zod";

export const exportReservationSchema = z.object({
  rowCount: z.number().int().positive().max(2_000_000),
  exportFingerprint: z.string().regex(/^[a-f0-9]{64}$/),
  format: z.enum(["csv", "xlsx"]),
}).strict();

export function protectSpreadsheetCell(value: unknown): string {
  const text = value == null ? "" : String(value);
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
}

export function isValidIdempotencyKey(value: string | null): value is string {
  return Boolean(value && /^[A-Za-z0-9._:-]{16,128}$/.test(value));
}

export function createCsv(headers: readonly string[], rows: readonly Record<string, unknown>[]): string {
  const escape = (value: unknown) => `"${protectSpreadsheetCell(value).replaceAll('"', '""')}"`;
  return [headers.map(escape).join(","), ...rows.map((row) => headers.map((key) => escape(row[key])).join(","))].join("\r\n");
}
