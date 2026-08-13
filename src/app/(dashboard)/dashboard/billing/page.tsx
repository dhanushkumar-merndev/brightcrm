import Link from "next/link";
import { ArrowRight, CreditCard, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionState } from "@/components/dashboard/section-state";

export default function BillingPage() {
  const currentUsage = 0;
  const totalAllowance = 100;
  const percentage = Math.min((currentUsage / totalAllowance) * 100, 100);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 sm:space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end border-b border-border/60 pb-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold text-primary shadow-xs">
            <Sparkles className="size-3.5" aria-hidden="true" />
            <span>Free Allowance</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground">
            Billing and Usage
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Track your exported rows left, active plan tier, and payment history.
          </p>
        </div>

        <Button asChild size="lg" className="rounded-full px-6 font-bold shadow-md shadow-primary/20 shrink-0">
          <Link href="/pricing" className="flex items-center gap-2">
            <span>Upgrade Plan</span>
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>

      {/* Export Allowance Progress Meter Card */}
      <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Free Export Allowance</span>
            <h2 className="text-2xl font-black text-foreground mt-0.5">
              {currentUsage} / {totalAllowance} <span className="text-sm font-semibold text-muted-foreground">exported rows</span>
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/20">
            <Zap className="size-3.5 text-emerald-400" />
            100% Available
          </span>
        </div>

        <div className="space-y-2">
          <div className="h-3 w-full rounded-full bg-muted/60 overflow-hidden p-0.5 border border-border/40">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary via-indigo-500 to-emerald-400 transition-all duration-500"
              style={{ width: `${Math.max(percentage, 2)}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground font-medium">
            <span>Free rows do not auto-reset</span>
            <span>{totalAllowance - currentUsage} rows remaining</span>
          </div>
        </div>
      </div>

      {/* Metric Grid */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
          <p className="text-xs font-bold text-muted-foreground">Active Plan Tier</p>
          <p className="mt-2 text-2xl font-black text-foreground">Free Tier</p>
          <p className="mt-1 text-xs text-muted-foreground">₹0 Free allowance</p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
          <p className="text-xs font-bold text-muted-foreground">AI Mapping Allowance</p>
          <p className="mt-2 text-2xl font-black text-foreground">10 / 10</p>
          <p className="mt-1 text-xs text-muted-foreground">Suggestions available</p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
          <p className="text-xs font-bold text-muted-foreground">Custom Templates</p>
          <p className="mt-2 text-2xl font-black text-foreground">0 / 1</p>
          <p className="mt-1 text-xs text-muted-foreground">Default CRM always free</p>
        </div>
      </div>

      {/* Billing History */}
      <div className="space-y-4 pt-4">
        <h2 className="text-xl font-extrabold text-foreground tracking-tight">Payment Order History</h2>
        <SectionState
          icon={CreditCard}
          title="No payment history yet"
          description="Verified order references, Paytm transaction IDs, and safe invoices will appear here after upgrading. Spreadsheet row values are never included in payment records."
          action={
            <Button asChild variant="outline" className="rounded-full px-6 text-xs font-bold border-border/80">
              <Link href="/pricing">View Plans & Pricing</Link>
            </Button>
          }
        />
      </div>
    </div>
  );
}
