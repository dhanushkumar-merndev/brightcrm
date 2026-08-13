"use client";

import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  FileSpreadsheet,
  LayoutTemplate,
  Rows3,
  ShieldCheck,
  Sparkles,
  Upload,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatRowsLeft, useUsageStore } from "@/lib/usage-store";

export default function DashboardPage() {
  const planName = useUsageStore((store) => store.planName ?? "Free Tier");
  const exportRows = useUsageStore((store) => store.exportRows);
  const usedRows = useUsageStore((store) => store.usedRows);
  const remainingRows = useUsageStore((store) => store.remainingRows);
  const usageValue = exportRows === null
    ? `${usedRows.toLocaleString("en-IN")} exported`
    : typeof exportRows === "number"
      ? `${usedRows.toLocaleString("en-IN")} / ${exportRows.toLocaleString("en-IN")}`
      : "—";
  const usagePercent = typeof exportRows === "number" && exportRows > 0
    ? Math.min(100, Math.round((usedRows / exportRows) * 100))
    : 0;
  const stats = [
    {
      label: "Current Plan",
      value: planName,
      sub: formatRowsLeft(remainingRows),
      icon: Sparkles,
      badge: "Active",
      badgeColor: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    },
    {
      label: "Exported This Cycle",
      value: usageValue,
      sub: formatRowsLeft(remainingRows),
      icon: Rows3,
      badge: `${usagePercent}% used`,
      badgeColor: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    },
    {
      label: "AI Mapping Credits",
      value: "10 / 10",
      sub: "Suggestions available",
      icon: Bot,
      badge: "100% available",
      badgeColor: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
    },
    {
      label: "Custom Templates",
      value: "0 / 1",
      sub: "Default CRM active",
      icon: LayoutTemplate,
      badge: "0 of 1 created",
      badgeColor: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    },
  ] as const;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 sm:space-y-8 pb-10">
      {/* Stat Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="group flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 shadow-2xs transition-all duration-200 hover:border-primary/40 hover:shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-muted-foreground">{stat.label}</span>
                  <p className="text-2xl font-bold tracking-tight text-foreground">{stat.value}</p>
                </div>
                <div className="flex size-9 items-center justify-center rounded-xl bg-muted/60 text-muted-foreground border border-border/60 group-hover:text-primary group-hover:border-primary/30 group-hover:bg-primary/10 transition-colors">
                  <Icon className="size-4.5" aria-hidden="true" />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-border/50">
                <span className="text-[11px] font-medium text-muted-foreground truncate">{stat.sub}</span>
                <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold shrink-0 ${stat.badgeColor}`}>
                  {stat.badge}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Responsive Main Layout Grid with Matching Card Heights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Recent Local Jobs Column */}
        <div className="lg:col-span-7 flex flex-col rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-2xs space-y-5">
          <div className="flex items-center justify-between border-b border-border/60 pb-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-foreground tracking-tight">Recent Local Jobs</h2>
              <p className="text-xs text-muted-foreground">On-device audit history</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              <span>Metadata only</span>
            </span>
          </div>

          <div className="flex-1 flex flex-col justify-center items-center rounded-xl border border-dashed border-border bg-muted/20 p-6 sm:p-8 text-center space-y-4">
            <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20 shadow-2xs">
              <Upload className="size-6" aria-hidden="true" />
            </div>

            <div className="space-y-1 max-w-sm mx-auto">
              <h3 className="font-bold text-foreground text-sm sm:text-base">No processing history yet</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Only safe job metadata appears here—never original file names or row contents.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold text-muted-foreground">
              <span className="rounded-md bg-card px-2.5 py-1 border border-border/60 shadow-2xs">CSV</span>
              <span className="rounded-md bg-card px-2.5 py-1 border border-border/60 shadow-2xs">XLSX</span>
              <span className="rounded-md bg-card px-2.5 py-1 border border-border/60 shadow-2xs">TSV</span>
              <span className="rounded-md bg-card px-2.5 py-1 border border-border/60 shadow-2xs">ODS</span>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button asChild size="default" className="rounded-xl px-5 text-xs font-bold w-full sm:w-auto">
                <Link href="/dashboard/process" className="flex items-center justify-center gap-2">
                  <FileSpreadsheet className="size-4" />
                  <span>Choose a file to clean</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Supporter Community Boost Card Column (Matches Height) */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-2xs space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                <Zap className="size-3.5" /> Free Quota Boost
              </span>
              <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full border border-primary/20">
                1,000 Rows/Mo
              </span>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold text-foreground text-base sm:text-lg">Unlock Community Boost</h3>
              <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
                Raise your Free plan allowance from 100 to 1,000 exported rows per 30 days with a quick supporter claim.
              </p>
            </div>

            <div className="rounded-xl bg-muted/40 p-4 border border-border/50 space-y-2.5 text-xs font-medium text-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
                <span>10x monthly row export quota (1,000 rows/cycle)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
                <span>100% Free forever—no credit card required</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
                <span>Instant activation on your account</span>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <Button asChild size="lg" className="w-full rounded-xl text-xs font-bold shadow-xs transition-transform hover:scale-[1.01] active:scale-[0.99]">
              <Link href="/dashboard/community" className="flex items-center justify-center gap-2">
                <span>Claim Community Boost</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
