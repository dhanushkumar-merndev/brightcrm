import Link from "next/link";
import { ArrowRight, BarChart3, CloudCog, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionState } from "@/components/dashboard/section-state";

export default function AnalyticsPage() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 sm:space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end border-b border-border/60 pb-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold text-primary shadow-xs">
            <CloudCog className="size-3.5" aria-hidden="true" />
            <span>Analytics Custom Plan Feature</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground">
            Cleaned-Data Analytics
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
            Aggregate charts, data distribution trends, and optional cloud analytics storage for explicitly approved cleaned datasets.
          </p>
        </div>

        <Button asChild size="lg" className="rounded-full px-6 font-bold shadow-md shadow-primary/20 shrink-0">
          <Link href="/pricing" className="flex items-center gap-2">
            <span>Explore Analytics Custom</span>
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>

      {/* Analytics Reassurance Card */}
      <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20">
            <BarChart3 className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-extrabold text-foreground">Explicit Confirmation Required</h3>
            <p className="text-xs text-muted-foreground">Cleaned rows are stored in the cloud ONLY after explicit opt-in review and confirmation.</p>
          </div>
        </div>
      </div>

      {/* Section State */}
      <SectionState
        icon={LockKeyhole}
        title="Analytics Storage is Disabled on Free Tier"
        description="Your local spreadsheet cleaning workflow remains 100% functional. No cleaned rows have been uploaded or saved to the cloud."
        action={
          <Button asChild variant="outline" className="rounded-full px-6 text-xs font-bold border-border/80">
            <Link href="/pricing">Review Analytics Custom Plan</Link>
          </Button>
        }
      />
    </div>
  );
}
