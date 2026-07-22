"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ShieldCheck, HardDrive, Lock, HelpCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PricingCards } from "@/components/marketing/pricing-cards";
import { CommunityBoostBanner } from "@/components/marketing/community-boost-banner";
import { PricingFeatureMatrix } from "@/components/marketing/pricing-feature-matrix";
import { PRICING_CONTENT } from "@/content/marketing/pricing";
import { useLowEndDevice } from "@/lib/use-device-performance";

export default function PricingPage() {
  const shouldReduceMotion = useReducedMotion();
  const isLowEndDevice = useLowEndDevice();
  const useConstrainedMotion = shouldReduceMotion || isLowEndDevice;
  const hero = PRICING_CONTENT.hero;
  const storageInfo = PRICING_CONTENT.analyticsStorage;

  return (
    <div className="relative overflow-hidden min-h-screen pb-20">
      {!isLowEndDevice && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 -z-10 hidden size-[520px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl lg:block"
        />
      )}

      <div className="container-shell pt-10 sm:pt-16 space-y-16">
        {/* Main Hero Header Section */}
        <motion.div
          initial={useConstrainedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, ease: "easeOut" }}
          className="mx-auto max-w-3xl text-center space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs sm:text-sm font-bold text-primary shadow-xs">
            <ShieldCheck className="size-4 text-emerald-400" aria-hidden="true" />
            <span>{hero.badge}</span>
          </div>

          <h1 className="text-4xl font-black tracking-tight sm:text-6xl lg:text-6xl text-foreground text-balance leading-tight">
            Simple pricing with{" "}
            <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400 bg-clip-text text-transparent">
              clear export allowances
            </span>
          </h1>

          <p className="text-base sm:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            {hero.subtitle}
          </p>

          {/* Privacy Guarantee Pill */}
          <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/90 px-4 py-2 text-xs font-semibold text-muted-foreground shadow-sm">
            <Lock className="size-3.5 text-primary shrink-0" aria-hidden="true" />
            <span>{hero.disclaimer}</span>
          </div>
        </motion.div>

        {/* Pricing Cards Section */}
        <PricingCards />

        {/* Community Boost Unlock Section */}
        <CommunityBoostBanner />

        {/* Analytics Custom Storage Info Card */}
        <motion.div
          initial={useConstrainedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.32 }}
        >
          <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm sm:rounded-3xl sm:p-8 lg:shadow-md">
            <div className="flex flex-col sm:flex-row gap-5 items-start">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary border border-primary/20 shadow-inner">
                <HardDrive className="size-7" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-foreground">
                  {storageInfo.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {storageInfo.description}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Detailed Feature Comparison Matrix */}
        <PricingFeatureMatrix />

        {/* Dedicated FAQ Navigation Footer Banner */}
        <div className="mx-auto max-w-4xl rounded-2xl border border-border/80 bg-card p-8 text-center shadow-sm sm:rounded-3xl sm:p-10 lg:shadow-md">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-4">
            <HelpCircle className="size-6" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-extrabold text-foreground sm:text-3xl">
            Have questions about plans, AI, or privacy?
          </h2>
          <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">
            Visit our dedicated categorized FAQ page for clear, detailed answers about how Bright CRM protects your spreadsheet data.
          </p>
          <div className="mt-6 flex justify-center">
            <Button asChild className="rounded-full px-6 py-3 font-semibold shadow-md">
              <Link href="/faq">
                View Categorized FAQ
                <ArrowRight className="ml-2 size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
