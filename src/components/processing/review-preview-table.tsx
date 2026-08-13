"use client";

import * as React from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { RowCategory } from "@/domain/processing/engine";
import type { TemplateColumn } from "@/domain/templates/schema";
import type { ProcessResult, PreviewRow } from "@/workers/protocol";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const CATEGORIES = ["good", "missing", "skipped", "duplicate"] as const satisfies readonly RowCategory[];
const CATEGORY_LABELS: Record<RowCategory, string> = {
  good: "Good",
  missing: "Missing / Bad",
  skipped: "Skipped",
  duplicate: "Duplicate",
};
const PAGE_SIZES = [25, 50, 100] as const;

interface ReviewPreviewTableProps {
  result: ProcessResult;
  columns: readonly TemplateColumn[];
}

function issueLabel(row: PreviewRow, columns: readonly TemplateColumn[]) {
  if (row.category === "good") return "Ready";
  if (row.category === "skipped") return "Blank or skipped row";
  if (row.category === "duplicate") return "Duplicate detected";
  const labels = row.missingFields.map((key) => columns.find((column) => column.key === key)?.label ?? key);
  return labels.length ? `Missing: ${labels.join(", ")}` : "Needs review";
}

function clampPage(page: number, pageCount: number) {
  return Math.min(Math.max(page, 0), Math.max(0, pageCount - 1));
}

export function ReviewPreviewTable({ result, columns }: ReviewPreviewTableProps) {
  const [category, setCategory] = React.useState<RowCategory>("good");
  const [pageSize, setPageSize] = React.useState<(typeof PAGE_SIZES)[number]>(25);
  const [page, setPage] = React.useState(0);
  const parentRef = React.useRef<HTMLDivElement>(null);
  const previews = result.previewByCategory;
  const rows = React.useMemo(() => previews[category] ?? [], [category, previews]);
  const totalCategoryRows = result.counts[category] ?? 0;
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = clampPage(page, pageCount);
  const pageRows = React.useMemo(
    () => rows.slice(safePage * pageSize, safePage * pageSize + pageSize),
    [pageSize, rows, safePage],
  );
  const gridTemplateColumns = `72px repeat(${columns.length}, minmax(150px, 1fr)) minmax(190px, 1.1fr)`;
  // TanStack Virtual intentionally returns imperative helpers; this table keeps them local.
  // eslint-disable-next-line react-hooks/incompatible-library
  const rowVirtualizer = useVirtualizer({
    count: pageRows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 48,
    overscan: 8,
  });
  const visibleRows = rowVirtualizer.getVirtualItems();
  const firstVisible = rows.length === 0 ? 0 : safePage * pageSize + 1;
  const lastVisible = Math.min(rows.length, (safePage + 1) * pageSize);

  React.useEffect(() => {
    setPage(0);
    parentRef.current?.scrollTo?.({ top: 0 });
  }, [category, pageSize]);

  React.useEffect(() => {
    parentRef.current?.scrollTo?.({ top: 0 });
  }, [safePage]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((item) => {
          const selected = item === category;
          return (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={cn(
                "min-h-10 rounded-full border px-4 text-xs font-extrabold transition-colors",
                selected
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border/80 bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
              aria-pressed={selected}
            >
              {CATEGORY_LABELS[item]} ({result.counts[item].toLocaleString("en-IN")})
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-border/80 bg-background">
        <div className="flex flex-col gap-3 border-b border-border/70 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-extrabold text-foreground">{CATEGORY_LABELS[category]} rows</p>
            <p className="text-xs text-muted-foreground">
              Showing {firstVisible.toLocaleString("en-IN")}-{lastVisible.toLocaleString("en-IN")} of {rows.length.toLocaleString("en-IN")} local preview rows
              {totalCategoryRows > rows.length ? ` (${totalCategoryRows.toLocaleString("en-IN")} total)` : ""}
            </p>
          </div>

          <label className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
            Rows per page
            <select
              value={pageSize}
              onChange={(event) => setPageSize(Number(event.target.value) as (typeof PAGE_SIZES)[number])}
              className="h-10 rounded-xl border border-border/80 bg-card px-3 text-foreground"
              data-lenis-prevent
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          </label>
        </div>

        {rows.length === 0 ? (
          <div className="p-8 text-center text-sm font-semibold text-muted-foreground">
            No {CATEGORY_LABELS[category].toLowerCase()} rows in this local preview.
          </div>
        ) : (
          <div className="overflow-x-auto" data-lenis-prevent>
            <div className="min-w-[980px]">
              <div
                role="row"
                className="grid border-b border-border/70 bg-muted/50 px-3 py-3 text-left text-xs font-black uppercase tracking-wide text-muted-foreground"
                style={{ gridTemplateColumns }}
              >
                <span>Row</span>
                {columns.map((column) => <span key={column.key}>{column.label}</span>)}
                <span>Status</span>
              </div>

              <div ref={parentRef} className="max-h-[430px] overflow-y-auto" data-lenis-prevent>
                <div className="relative" style={{ height: rowVirtualizer.getTotalSize() }}>
                  {visibleRows.map((virtualRow) => {
                    const row = pageRows[virtualRow.index];
                    if (!row) return null;

                    return (
                      <div
                        key={`${category}-${row.rowNumber}`}
                        role="row"
                        className="absolute left-0 top-0 grid w-full items-center border-b border-border/60 px-3 text-sm text-foreground"
                        style={{
                          gridTemplateColumns,
                          minHeight: virtualRow.size,
                          transform: `translateY(${virtualRow.start}px)`,
                        }}
                      >
                        <span className="font-bold text-muted-foreground">#{row.rowNumber}</span>
                        {columns.map((column) => (
                          <span key={column.key} className="truncate pr-3">
                            {row.values[column.key] || "—"}
                          </span>
                        ))}
                        <span className={cn(
                          "truncate text-xs font-bold",
                          row.category === "missing" && "text-danger",
                          row.category === "duplicate" && "text-amber-600 dark:text-amber-400",
                          row.category === "skipped" && "text-muted-foreground",
                          row.category === "good" && "text-success",
                        )}>
                          {issueLabel(row, columns)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-border/70 p-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-semibold text-muted-foreground">
            Page {(safePage + 1).toLocaleString("en-IN")} of {pageCount.toLocaleString("en-IN")}
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPage((current) => clampPage(current - 1, pageCount))}
              disabled={safePage === 0}
              className="min-h-10 rounded-xl text-xs font-bold"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPage((current) => clampPage(current + 1, pageCount))}
              disabled={safePage >= pageCount - 1}
              className="min-h-10 rounded-xl text-xs font-bold"
            >
              Next
              <ChevronRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>

      {totalCategoryRows > rows.length && (
        <p className="rounded-xl border border-border/70 bg-muted/40 p-3 text-xs font-semibold text-muted-foreground">
          Preview is capped locally for device performance. Counts and export still use the full local processing result.
        </p>
      )}
    </div>
  );
}
