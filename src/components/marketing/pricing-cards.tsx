"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Sparkles, Zap } from "lucide-react";
import { AuthLauncher } from "@/components/auth/auth-launcher";
import { PLAN_CATALOG, PlanCode } from "@/domain/plans/catalog";
import { formatIndianNumber, cn } from "@/lib/utils";
import { PRICING_CONTENT } from "@/content/marketing/pricing";
import { useLowEndDevice } from "@/lib/use-device-performance";

const PLAN_ORDER: PlanCode[] = ["free", "starter", "business", "analytics_custom"];

interface AnimatedPriceCountProps {
  value: number;
  className?: string;
}

function AnimatedPriceCount({ value, className }: AnimatedPriceCountProps) {
  const shouldReduceMotion = useReducedMotion();
  const isLowEndDevice = useLowEndDevice();
  const [displayValue, setDisplayValue] = React.useState(value);
  const prevValueRef = React.useRef(value);

  React.useEffect(() => {
    if (shouldReduceMotion || isLowEndDevice) {
      prevValueRef.current = value;
      return;
    }

    const startValue = prevValueRef.current;
    const endValue = value;

    if (startValue === endValue) return;

    const startTime = performance.now();
    const duration = 450;

    let animationFrameId: number;

    const updateCount = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startValue + (endValue - startValue) * easedProgress);

      setDisplayValue(current);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(updateCount);
      } else {
        setDisplayValue(endValue);
        prevValueRef.current = endValue;
      }
    };

    animationFrameId = requestAnimationFrame(updateCount);

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [isLowEndDevice, shouldReduceMotion, value]);

  const outputValue = shouldReduceMotion || isLowEndDevice ? value : displayValue;

  return (
    <span className={className}>
      {formatIndianNumber(outputValue)}
    </span>
  );
}

export function PricingCards() {
  const [annual, setAnnual] = React.useState(false);
  const [selectedMobilePlan, setSelectedMobilePlan] = React.useState<PlanCode>("business");
  const shouldReduceMotion = useReducedMotion();
  const isLowEndDevice = useLowEndDevice();
  const useConstrainedMotion = shouldReduceMotion || isLowEndDevice;

  return (
    <div className="space-y-12">
      {/* Billing Interval Toggle Switch */}
      <div className="flex flex-col items-center gap-3">
        <div className="relative inline-flex max-w-full items-center rounded-full border border-border/80 bg-card p-1.5 shadow-sm select-none">
          <button
            type="button"
            onClick={() => setAnnual(false)}
            className={cn(
              "relative z-10 flex min-h-[44px] items-center justify-center rounded-full px-5 text-sm font-bold transition-colors duration-200 sm:px-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
              !annual ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {!annual && (
              <motion.div
                layoutId="billing-squishy-pill"
                className="absolute inset-0 rounded-full bg-primary shadow-md shadow-primary/25"
                transition={useConstrainedMotion ? { duration: 0.18 } : {
                  type: "spring",
                  stiffness: 420,
                  damping: 24,
                  mass: 0.8,
                }}
              />
            )}
            <span className="relative z-10">{PRICING_CONTENT.billingToggle.monthly}</span>
          </button>

          <button
            type="button"
            onClick={() => setAnnual(true)}
            className={cn(
              "relative z-10 flex min-h-[44px] items-center gap-2 rounded-full px-5 text-sm font-bold transition-colors duration-200 sm:px-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
              annual ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {annual && (
              <motion.div
                layoutId="billing-squishy-pill"
                className="absolute inset-0 rounded-full bg-primary shadow-md shadow-primary/25"
                transition={useConstrainedMotion ? { duration: 0.18 } : {
                  type: "spring",
                  stiffness: 420,
                  damping: 24,
                  mass: 0.8,
                }}
              />
            )}
            <span className="relative z-10">{PRICING_CONTENT.billingToggle.annual}</span>
            <span className={cn(
              "relative z-10 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold transition-colors",
              annual
                ? "bg-white/20 text-white dark:bg-black/30"
                : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25"
            )}>
              {PRICING_CONTENT.billingToggle.savingsBadge}
            </span>
          </button>
        </div>

        <p className="text-xs text-muted-foreground text-center font-medium flex items-center gap-1.5">
          <Zap className="size-3.5 text-emerald-400 inline" aria-hidden="true" />
          Annual plans lock in founding rates with ~17% total savings.
        </p>
      </div>

      {/* Mobile Plan Selector Tabs (< 768px screens) */}
      <div className="flex md:hidden overflow-x-auto pb-3 pt-1 gap-2 scrollbar-none snap-x justify-start sm:justify-center">
        {PLAN_ORDER.map((code) => {
          const plan = PLAN_CATALOG[code];
          const isSelected = selectedMobilePlan === code;
          return (
            <button
              key={`mobile-tab-${code}`}
              type="button"
              onClick={() => setSelectedMobilePlan(code)}
              className={cn(
                "snap-center min-h-[44px] shrink-0 rounded-full border px-5 py-2.5 text-xs font-bold transition-colors duration-200",
                isSelected
                  ? "bg-primary text-primary-foreground border-primary shadow-sm"
                  : "bg-card/70 text-muted-foreground border-border/80 hover:bg-muted"
              )}
            >
              {plan.name}
              {plan.badge && (
                <span className="ml-1.5 rounded-full bg-primary/20 px-1.5 py-0.2 text-[10px] text-primary-foreground">
                  {plan.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 items-stretch">
        {PLAN_ORDER.map((code, idx) => {
          const plan = PLAN_CATALOG[code];
          const planMeta = PRICING_CONTENT.plans[code as keyof typeof PRICING_CONTENT.plans];
          const isPopular = code === "business";
          const price = annual && plan.annualPrice ? plan.annualPrice : plan.monthlyPrice;
          const isMobileActive = selectedMobilePlan === code;

          return (
            <motion.div
              key={code}
              initial={useConstrainedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.32, delay: useConstrainedMotion ? 0 : idx * 0.04 }}
              className={cn(
                "flex flex-col h-full",
                !isMobileActive && "hidden md:flex"
              )}
            >
              {/* Outer Card Wrap with Gradient Border for Popular Card */}
              <div
                className={cn(
                  "relative flex h-full flex-col rounded-2xl transition-colors duration-200 sm:rounded-3xl",
                  isPopular
                    ? "p-[2px] bg-primary shadow-md md:-translate-y-1"
                    : "p-[1px] bg-border/60 hover:bg-border lg:hover:shadow-md"
                )}
              >
                <div className="relative flex h-full flex-col overflow-hidden rounded-[calc(1rem-1px)] bg-card p-6 sm:rounded-[calc(1.5rem-1px)] sm:p-7">
                  {/* Top Badge & Tier Header */}
                  <div className="flex items-center justify-between gap-2 min-h-[30px] mb-2">
                    {plan.badge ? (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold tracking-wide shadow-xs",
                          isPopular
                            ? "bg-primary text-primary-foreground"
                            : "bg-secondary text-secondary-foreground"
                        )}
                      >
                        {isPopular && <Sparkles className="size-3 text-amber-300" aria-hidden="true" />}
                        {plan.badge}
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                        {plan.name} Tier
                      </span>
                    )}
                  </div>

                  <h3 className="text-2xl font-black text-foreground tracking-tight">
                    {plan.name}
                  </h3>

                  <p className="mt-1 text-xs text-muted-foreground min-h-[36px] leading-relaxed">
                    {planMeta?.tagline}
                  </p>

                  {/* Pricing Display with Animated Counting Number */}
                  <div className="my-6 border-y border-border/50 py-5 space-y-1">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xl font-bold text-muted-foreground">₹</span>
                      <AnimatedPriceCount
                        value={price}
                        className="text-4xl sm:text-5xl font-black text-foreground tracking-tight font-sans"
                      />
                      <span className="text-xs font-semibold text-muted-foreground">
                        / {annual && plan.annualPrice ? "year" : "30 days"}
                      </span>
                    </div>

                    {annual && plan.annualPrice ? (
                      <p className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1 pt-1">
                        <Zap className="size-3" />
                        Equivalent to ₹
                        <AnimatedPriceCount value={Math.round(plan.annualPrice / 12)} />
                        /month
                      </p>
                    ) : (
                      <p className="text-[11px] text-muted-foreground pt-1">
                        Billed every 30 days
                      </p>
                    )}
                  </div>

                  {/* Feature Bullet List */}
                  <ul className="space-y-3 text-xs sm:text-sm flex-1 mb-6">
                    <li className="flex items-start gap-3">
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 mt-0.5">
                        <Check className="size-3 stroke-[3]" />
                      </span>
                      <span className="font-semibold text-foreground">
                        {plan.exportedRows === null
                          ? "Unlimited exported rows (fair use)"
                          : `${formatIndianNumber(plan.exportedRows)} exported rows / cycle`}
                      </span>
                    </li>

                    <li className="flex items-start gap-3">
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 mt-0.5">
                        <Check className="size-3 stroke-[3]" />
                      </span>
                      <span className="text-muted-foreground">
                        <strong className="text-foreground font-semibold">{plan.customTemplates}</strong> custom CRM {plan.customTemplates === 1 ? "template" : "templates"}
                      </span>
                    </li>

                    <li className="flex items-start gap-3">
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 mt-0.5">
                        <Check className="size-3 stroke-[3]" />
                      </span>
                      <span className="text-muted-foreground">
                        <strong className="text-foreground font-semibold">{formatIndianNumber(plan.aiMappings)}</strong> AI mapping suggestions
                      </span>
                    </li>

                    <li className="flex items-start gap-3">
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 mt-0.5">
                        <Check className="size-3 stroke-[3]" />
                      </span>
                      <span className="text-muted-foreground">
                        {plan.ads === "none" ? (
                          <span className="font-semibold text-foreground">Ad-free experience</span>
                        ) : plan.ads === "light" ? (
                          "One light, family-safe banner"
                        ) : (
                          "Standard family-safe ads"
                        )}
                      </span>
                    </li>

                    <li className="flex items-start gap-3">
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 mt-0.5">
                        <Check className="size-3 stroke-[3]" />
                      </span>
                      <span className="text-muted-foreground">
                        {plan.analyticsStorage ? (
                          <span className="font-semibold text-emerald-400">
                            Cleaned-row Analytics cloud storage
                          </span>
                        ) : (
                          "Your uploaded data is not stored"
                        )}
                      </span>
                    </li>
                  </ul>

                  {/* Auth Launcher Action Button */}
                  <div className="mt-auto pt-2 w-full">
                    <AuthLauncher
                      label={planMeta?.cta ?? "Choose plan"}
                      className="w-full rounded-full min-h-[44px] text-sm font-bold shadow-md shadow-primary/20"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
