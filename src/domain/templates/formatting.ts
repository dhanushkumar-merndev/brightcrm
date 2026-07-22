import { formattingCodeSchema, type FormattingCode } from "./schema";

export type CellValue = string | number | boolean | Date | null | undefined;
export type CellAlignment = "left" | "right" | "center";
export interface FormattingContext { now?: Date; dictionary?: Record<string, string>; }
export interface FormattedCell { value: string; alignment?: CellAlignment; }

const text = (value: CellValue) => value == null ? "" : value instanceof Date ? value.toISOString() : String(value);
const validDate = (value: string) => {
  if (!value.trim()) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};
const titleCase = (value: string) => value.toLocaleLowerCase("en-IN").replace(/\b\p{L}/gu, (letter) => letter.toLocaleUpperCase("en-IN"));
const dateParts = (date: Date) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(date);
const timeParts = (date: Date, seconds: boolean) => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: seconds ? "2-digit" : undefined, hour12: false, timeZone: "Asia/Kolkata" }).format(date);

const transforms: Record<Exclude<FormattingCode, "l" | "r" | "z">, (value: string, context: FormattingContext) => string> = {
  f: (value) => value.toLocaleUpperCase("en-IN"),
  g: (value) => value.toLocaleLowerCase("en-IN"),
  h: titleCase,
  d: (value) => value.replace(/\D/g, "").slice(-10),
  e: (value) => value ? value.startsWith("+91") ? value : `+91${value.replace(/^91/, "")}` : "",
  i: (value) => (value.match(/-?\d+/)?.[0] ?? ""),
  a: (_value, context) => (context.now ?? new Date()).toISOString().slice(0, 10),
  b: (value, context) => timeParts(validDate(value) ?? context.now ?? new Date(), false),
  c: (value, context) => timeParts(validDate(value) ?? context.now ?? new Date(), true),
  n: (value) => validDate(value)?.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", hour12: false }) ?? value,
  j: (value) => value.replaceAll("-", ""),
  u: (value) => value.replaceAll("_", ""),
  x: (value) => value.replaceAll(".", ""),
  p: (value) => { const date = validDate(value); return date ? dateParts(date) : value; },
  "0": () => "",
  k: (value, context) => context.dictionary?.[value] ?? value,
  q: (value, context) => context.dictionary?.[value] ?? context.dictionary?.["**default**"] ?? value,
};

export function formatCell(value: CellValue, codes: readonly string[], context: FormattingContext = {}): FormattedCell {
  const parsedCodes = codes.map((code) => formattingCodeSchema.parse(code));
  let output = text(value);
  let alignment: CellAlignment | undefined;
  for (const code of parsedCodes) {
    if (code === "l") alignment = "left";
    else if (code === "r") alignment = "right";
    else if (code === "z") alignment = "center";
    else output = transforms[code](output, context);
  }
  return { value: output, ...(alignment ? { alignment } : {}) };
}
