import { z } from "zod";

export const formattingCodeSchema = z.enum(["f", "g", "h", "l", "r", "z", "d", "e", "i", "a", "b", "c", "n", "j", "u", "x", "p", "0", "k", "q"]);
export type FormattingCode = z.infer<typeof formattingCodeSchema>;

export const templateColumnSchema = z.object({
  id: z.string().uuid(),
  key: z.string().regex(/^[a-z][a-z0-9_]*$/),
  label: z.string().trim().min(1).max(80),
  type: z.enum(["text", "email", "phone", "number", "integer", "date", "datetime", "time", "boolean"]),
  required: z.boolean(),
  position: z.number().int().nonnegative(),
  formattingCodes: z.array(formattingCodeSchema).max(12),
  aliases: z.array(z.string().trim().min(1).max(80)).max(30),
  dedupeEligible: z.boolean(),
});

export const templateSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1).max(80),
  ownerId: z.string().uuid().nullable(),
  isDefault: z.boolean(),
  columns: z.array(templateColumnSchema).min(1).max(100),
  createdAt: z.string().datetime(),
}).superRefine((template, ctx) => {
  const keys = template.columns.map((column) => column.key);
  if (new Set(keys).size !== keys.length) ctx.addIssue({ code: "custom", message: "Column keys must be unique", path: ["columns"] });
  const positions = template.columns.map((column) => column.position);
  if (new Set(positions).size !== positions.length) ctx.addIssue({ code: "custom", message: "Column positions must be unique", path: ["columns"] });
});

export type TemplateColumn = z.infer<typeof templateColumnSchema>;
export type Template = z.infer<typeof templateSchema>;
