"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Lock, Save, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { FormattingCode, Template, TemplateColumn } from "@/domain/templates/schema";

const MAPPING_NAMES: Record<FormattingCode, string> = {
  f: "UPPERCASE",
  g: "lowercase",
  h: "Title Case",
  l: "Align Left",
  r: "Align Right",
  z: "Align Center",
  d: "Keep Last 10 Digits",
  e: "Add +91",
  i: "Integers Only",
  a: "Today's Date",
  b: "Time HH:MM",
  c: "Time HH:MM:SS",
  n: "Convert to IST",
  j: "Remove Dashes",
  u: "Remove Underscores",
  x: "Remove Dots",
  p: "D MMM YYYY",
  "0": "Blank Column",
  k: "Dictionary Lookup",
  q: "Dictionary Lookup Default",
};

const MAPPING_OPTIONS = Object.entries(MAPPING_NAMES) as [FormattingCode, string][];

interface TemplateDetailProps {
  template: Template;
  mode: "system" | "new-custom";
}

function toCreateColumns(columns: TemplateColumn[]) {
  return columns.map((column) => ({
    key: column.key,
    label: column.label,
    type: column.type,
    required: column.required,
    position: column.position,
    formattingCodes: column.formattingCodes,
    aliases: column.aliases,
    dedupeEligible: column.dedupeEligible,
  }));
}

export function TemplateDetail({ template, mode }: TemplateDetailProps) {
  const locked = mode === "system";
  const [name, setName] = React.useState(mode === "new-custom" ? "" : template.name);
  const [columns, setColumns] = React.useState(template.columns);
  const [notice, setNotice] = React.useState<string>();
  const [saving, setSaving] = React.useState(false);

  const updateColumn = (columnId: string, patch: Partial<TemplateColumn>) => {
    if (locked) return;

    setColumns((current) =>
      current.map((column) => (column.id === columnId ? { ...column, ...patch } : column)),
    );
  };

  const toggleMappingName = (column: TemplateColumn, code: FormattingCode) => {
    const nextCodes = column.formattingCodes.includes(code)
      ? column.formattingCodes.filter((currentCode) => currentCode !== code)
      : [...column.formattingCodes, code];

    updateColumn(column.id, { formattingCodes: nextCodes });
  };

  const saveTemplate = async () => {
    if (locked || !name.trim()) return;

    setSaving(true);
    setNotice(undefined);

    try {
      const response = await fetch("/api/templates", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, columns: toCreateColumns(columns) }),
      });
      const body = await response.json();
      setNotice(response.ok ? "Custom template saved." : body.error?.message ?? "Template could not be saved.");
    } catch {
      setNotice("Template could not be saved. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-10">
      <div className="flex flex-col justify-between gap-4 border-b border-border/60 pb-6 sm:flex-row sm:items-end">
        <div className="space-y-3">
          <Button asChild variant="ghost" className="h-9 rounded-xl px-2 text-xs font-bold text-muted-foreground">
            <Link href="/dashboard/templates">
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Back to templates</span>
            </Link>
          </Button>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-bold text-primary shadow-xs">
              {locked ? <Lock className="size-3.5" aria-hidden="true" /> : <ShieldCheck className="size-3.5" aria-hidden="true" />}
              <span>{locked ? "System template - locked" : "Custom template editor"}</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              {locked ? template.name : "New custom template"}
            </h1>
            <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {locked
                ? "System templates use the same column and mapping-name view as custom templates, but fields are locked and cannot be changed."
                : "Edit the template name, destination columns, data types, and mapping names before saving."}
            </p>
          </div>
        </div>

        <Button
          type="button"
          onClick={saveTemplate}
          disabled={locked || saving || !name.trim()}
          className="shrink-0 rounded-xl px-5 text-xs font-bold"
        >
          {locked ? <Lock className="size-4" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
          <span>{locked ? "Locked Template" : saving ? "Saving..." : "Save Custom Template"}</span>
        </Button>
      </div>

      <section className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
        <label className="block max-w-xl space-y-1.5 text-xs font-bold text-foreground">
          <span>Template name</span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            readOnly={locked}
            disabled={locked}
            placeholder="e.g. Lead Qualification CRM Template"
            className="h-11 w-full rounded-xl border border-border/80 bg-background px-3.5 text-sm font-semibold text-foreground placeholder:text-muted-foreground read-only:bg-muted/40 disabled:cursor-not-allowed disabled:opacity-80 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </label>
      </section>

      <section className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between border-b border-border/60 pb-3">
          <div>
            <h2 className="text-base font-extrabold text-foreground">Columns and mapping names</h2>
            <p className="text-xs text-muted-foreground">
              {locked ? "Field keys and mapping names are locked for this system template." : "Mapping names are comma-separated, for example: Title Case, Keep Last 10 Digits, Add +91."}
            </p>
          </div>
          <span className="rounded-full border border-border/70 bg-muted px-3 py-1 text-xs font-bold text-muted-foreground">
            {columns.length} fields
          </span>
        </div>

        <div className="space-y-3">
          {columns.map((column, index) => (
            <div key={column.id} className="rounded-xl border border-border/70 bg-background p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-xs font-black text-primary">Field {index + 1}</span>
                {locked && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    <Lock className="size-3" aria-hidden="true" />
                    Locked
                  </span>
                )}
              </div>

              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                <label className="space-y-1.5 text-xs font-bold text-foreground">
                  <span>Column label</span>
                  <input
                    value={column.label}
                    onChange={(event) => updateColumn(column.id, { label: event.target.value })}
                    readOnly={locked}
                    disabled={locked}
                    className="h-10 w-full rounded-lg border border-border/80 bg-card px-3 text-xs text-foreground disabled:cursor-not-allowed disabled:opacity-75 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </label>

                <label className="space-y-1.5 text-xs font-bold text-foreground">
                  <span>Field key</span>
                  <input
                    value={column.key}
                    onChange={(event) => updateColumn(column.id, { key: event.target.value })}
                    readOnly={locked}
                    disabled={locked}
                    className="h-10 w-full rounded-lg border border-border/80 bg-card px-3 font-mono text-xs text-primary disabled:cursor-not-allowed disabled:opacity-75 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </label>

                <label className="space-y-1.5 text-xs font-bold text-foreground">
                  <span>Type</span>
                  <select
                    value={column.type}
                    onChange={(event) => updateColumn(column.id, { type: event.target.value as TemplateColumn["type"] })}
                    disabled={locked}
                    className="h-10 w-full rounded-lg border border-border/80 bg-card px-3 text-xs capitalize text-foreground disabled:cursor-not-allowed disabled:opacity-75 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    {["text", "email", "phone", "number", "integer", "date", "datetime", "time", "boolean"].map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="space-y-1.5 text-xs font-bold text-foreground">
                  <span>Mapping names</span>
                  <details className="group relative">
                    <summary
                      onClick={(event) => {
                        if (locked) event.preventDefault();
                      }}
                      className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 rounded-lg border border-border/80 bg-card px-3 text-xs font-semibold text-foreground outline-none transition-colors hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-primary group-open:border-primary/60 aria-disabled:cursor-not-allowed aria-disabled:opacity-75"
                      aria-disabled={locked}
                    >
                      <span className="truncate">
                        {column.formattingCodes.length > 0
                          ? column.formattingCodes.map((code) => MAPPING_NAMES[code]).join(", ")
                          : "No mapping selected"}
                      </span>
                      <span aria-hidden="true" className="text-muted-foreground">▾</span>
                    </summary>

                    <div className="absolute z-20 mt-2 max-h-64 w-full overflow-auto rounded-xl border border-border/80 bg-card p-2 shadow-lg" data-lenis-prevent>
                      {MAPPING_OPTIONS.map(([code, label]) => (
                        <label
                          key={code}
                          className="flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                        >
                          <input
                            type="checkbox"
                            checked={column.formattingCodes.includes(code)}
                            onChange={() => toggleMappingName(column, code)}
                            disabled={locked}
                            className="size-4"
                          />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  </details>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-3">
                <label className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border/70 bg-card px-3 text-xs font-bold text-foreground">
                  <input
                    type="checkbox"
                    checked={column.required}
                    onChange={(event) => updateColumn(column.id, { required: event.target.checked })}
                    disabled={locked}
                    className="size-4"
                  />
                  Required
                </label>
                <label className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border/70 bg-card px-3 text-xs font-bold text-foreground">
                  <input
                    type="checkbox"
                    checked={column.dedupeEligible}
                    onChange={(event) => updateColumn(column.id, { dedupeEligible: event.target.checked })}
                    disabled={locked}
                    className="size-4"
                  />
                  Dedupe key
                </label>
              </div>

              {column.formattingCodes.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {column.formattingCodes.map((code) => (
                    <span key={code} className="rounded-md border border-primary/20 bg-primary/10 px-2 py-1 text-[11px] font-bold text-primary">
                      {MAPPING_NAMES[code]}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 p-3 text-xs font-bold text-primary">
          <CheckCircle2 className="size-4" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}
    </div>
  );
}
