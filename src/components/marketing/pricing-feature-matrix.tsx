"use client";

import * as React from "react";
import { Sparkles } from "lucide-react";
import { PRICING_CONTENT } from "@/content/marketing/pricing";
import { PLAN_CATALOG, PlanCode } from "@/domain/plans/catalog";
import { cn } from "@/lib/utils";

export function PricingFeatureMatrix() {
  const content = PRICING_CONTENT.featureMatrix;
  const [activeMobileTab, setActiveMobileTab] = React.useState<PlanCode>("business");

  return (
    <div className="space-y-8 rounded-2xl border border-border/80 bg-card p-6 shadow-sm sm:rounded-3xl sm:p-10 lg:shadow-md">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <h3 className="text-2xl font-black text-foreground sm:text-3xl tracking-tight">
          {content.title}
        </h3>
        <p className="text-sm sm:text-base text-muted-foreground">
          {content.subtitle}
        </p>
      </div>

      {/* Mobile Tab Strip for Feature Matrix Comparison */}
      <div className="flex sm:hidden overflow-x-auto gap-2 pb-2 scrollbar-none snap-x">
        {(["free", "starter", "business", "analytics_custom"] as PlanCode[]).map((code) => (
          <button
            key={`matrix-tab-${code}`}
            type="button"
            onClick={() => setActiveMobileTab(code)}
            className={cn(
              "min-h-[44px] shrink-0 snap-center rounded-full border px-4 py-2.5 text-xs font-bold transition-colors duration-200",
              activeMobileTab === code
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "bg-muted/70 text-muted-foreground border-border/80 hover:bg-muted"
            )}
          >
            {PLAN_CATALOG[code].name}
          </button>
        ))}
      </div>

      {/* Mobile Feature Breakdown List */}
      <div className="sm:hidden space-y-6">
        {content.categories.map((category) => (
          <div key={`mobile-cat-${category.name}`} className="space-y-3">
            <h4 className="text-xs font-bold text-primary uppercase tracking-wider border-b border-border/60 pb-2">
              {category.name}
            </h4>
            <div className="divide-y divide-border/40">
              {category.features.map((feature) => {
                const valueKey = activeMobileTab === "analytics_custom" ? "analytics" : activeMobileTab;
                const value = feature[valueKey as keyof typeof feature];
                return (
                  <div key={`mobile-feat-${feature.key}`} className="py-3 flex justify-between items-center gap-4 text-xs">
                    <span className="font-medium text-foreground">{feature.name}</span>
                    <span className="font-bold text-primary shrink-0 text-right">{value}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Desktop & Tablet Detailed Table View (uses border-separate & border-spacing-0 so rounded-t-2xl borders render smoothly) */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-left text-sm border-separate border-spacing-0">
          <thead>
            <tr>
              <th className="py-4 px-5 font-bold text-muted-foreground text-xs uppercase tracking-wider w-1/3 border-b border-border/80">
                Capability / Specification
              </th>
              <th className="py-4 px-4 font-bold text-foreground text-center border-b border-border/80">Free</th>
              <th className="py-4 px-4 font-bold text-foreground text-center border-b border-border/80">Starter</th>
              <th className="py-4 px-4 font-extrabold text-primary text-center bg-primary/10 rounded-t-2xl border-x border-t border-primary/30">
                <span className="flex items-center justify-center gap-1">
                  <Sparkles className="size-3.5 text-amber-400" aria-hidden="true" />
                  Business
                </span>
                <span className="block text-[10px] font-semibold text-primary">Most Popular</span>
              </th>
              <th className="py-4 px-4 font-bold text-foreground text-center border-b border-border/80">Analytics Custom</th>
            </tr>
          </thead>
          <tbody>
            {content.categories.map((category, catIdx) => (
              <React.Fragment key={`cat-${category.name}`}>
                <tr className="bg-muted/60">
                  <td colSpan={5} className="py-3 px-5 text-xs font-black uppercase tracking-wider text-primary border-l-4 border-primary border-b border-border/40">
                    {category.name}
                  </td>
                </tr>
                {category.features.map((feature, featureIdx) => {
                  const isLastCategory = catIdx === content.categories.length - 1;
                  const isLastFeature = featureIdx === category.features.length - 1;
                  const isAbsoluteLast = isLastCategory && isLastFeature;

                  return (
                    <tr key={`feat-${feature.key}`} className="transition-colors hover:bg-muted/20">
                      <td className="py-4 px-5 font-semibold text-foreground border-b border-border/40">
                        {feature.name}
                      </td>
                      <td className="py-4 px-4 text-center text-muted-foreground font-medium border-b border-border/40">
                        {feature.free}
                      </td>
                      <td className="py-4 px-4 text-center text-muted-foreground font-medium border-b border-border/40">
                        {feature.starter}
                      </td>
                      <td
                        className={cn(
                          "py-4 px-4 text-center font-bold text-foreground bg-primary/10 border-x border-primary/20",
                          isAbsoluteLast ? "rounded-b-2xl border-b border-b-primary/30" : "border-b border-b-border/40"
                        )}
                      >
                        {feature.business}
                      </td>
                        <td className="py-4 px-4 text-center text-muted-foreground font-medium border-b border-border/40">
                        {feature.analytics}
                      </td>
                    </tr>
                  );
                })}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
