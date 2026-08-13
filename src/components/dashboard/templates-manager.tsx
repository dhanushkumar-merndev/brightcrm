"use client";

import Link from "next/link";
import { ChevronRight, FilePlus2, Lock, Plus, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_TEMPLATE } from "@/domain/templates/default-template";

export function TemplatesManager() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-10">
      <div className="flex flex-col justify-between gap-4 border-b border-border/60 pb-6 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-bold text-primary shadow-xs">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            <span>0 of 1 Custom Templates Used</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Templates
          </h1>
          <p className="max-w-xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
            Choose a template to view columns and mapping names. System templates are locked, while custom templates can be edited.
          </p>
        </div>

        <Button asChild className="shrink-0 rounded-xl px-5 font-bold shadow-xs">
          <Link href="/dashboard/templates/new">
            <Plus className="size-4" aria-hidden="true" />
            <span>Create Custom Template</span>
          </Link>
        </Button>
      </div>

      <section className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between border-b border-border/60 pb-3">
          <div>
            <h2 className="text-base font-extrabold text-foreground">System Templates</h2>
            <p className="text-xs text-muted-foreground">Read-only platform templates.</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
            <Lock className="size-3.5" aria-hidden="true" />
            Locked
          </span>
        </div>

        <Link
          href="/dashboard/templates/default"
          className="flex min-h-16 items-center justify-between gap-4 rounded-xl border border-border/70 bg-background px-4 py-3 transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="min-w-0">
            <span className="block truncate text-sm font-extrabold text-foreground">
              {DEFAULT_TEMPLATE.name}
            </span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              {DEFAULT_TEMPLATE.columns.length} locked fields
            </span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        </Link>
      </section>

      <section className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between border-b border-border/60 pb-3">
          <div>
            <h2 className="text-base font-extrabold text-foreground">Custom Templates</h2>
            <p className="text-xs text-muted-foreground">User-defined templates appear here.</p>
          </div>
          <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
            1 Slot Available
          </span>
        </div>

        <Link
          href="/dashboard/templates/new"
          className="flex min-h-16 items-center justify-between gap-4 rounded-xl border border-dashed border-border/80 bg-background px-4 py-3 transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
              <FilePlus2 className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-extrabold text-foreground">
                Create custom template
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                Define columns and mapping names on the next page.
              </span>
            </span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
