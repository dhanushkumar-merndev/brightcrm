import Link from "next/link";
import { FileClock, FileSpreadsheet, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionState } from "@/components/dashboard/section-state";

export default function HistoryPage() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 sm:space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end border-b border-border/60 pb-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold text-primary shadow-xs">
            <FileClock className="size-3.5" aria-hidden="true" />
            <span>Metadata-Only Audit Trail</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground">
            Processing History
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
            Safe job IDs, exported row counts, completion status badges, and timestamps—never original file names or row values.
          </p>
        </div>

        <Button asChild size="lg" className="rounded-full px-6 font-bold shadow-md shadow-primary/20 shrink-0">
          <Link href="/dashboard/process" className="flex items-center gap-2">
            <FileSpreadsheet className="size-5" />
            <span>Start New Job</span>
          </Link>
        </Button>
      </div>

      {/* Privacy Notice Banner */}
      <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-xs sm:text-sm font-medium text-emerald-400">
        <ShieldCheck className="size-5 text-emerald-400 shrink-0" aria-hidden="true" />
        <span>
          Local browser history stores only non-sensitive execution metadata. Clearing your browser data or IndexedDB cache resets local history completely.
        </span>
      </div>

      {/* History Jobs SectionState */}
      <SectionState
        icon={FileClock}
        title="No local processing jobs yet"
        description="Completed local job metadata will appear here after your first export. Clean, validate, and export a spreadsheet file to generate your first audit record."
        action={
          <Button asChild variant="outline" className="rounded-full px-6 text-xs font-bold border-border/80">
            <Link href="/dashboard/process">Process your first file</Link>
          </Button>
        }
      />
    </div>
  );
}
