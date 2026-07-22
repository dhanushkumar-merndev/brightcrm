"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Sparkles, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthLauncher } from "@/components/auth/auth-launcher";
import { featureContent } from "@/content/marketing/features";
import { useLowEndDevice } from "@/lib/use-device-performance";

export default function FeaturesPage() {
  const shouldReduceMotion = useReducedMotion();
  const isLowEndDevice = useLowEndDevice();
  const useConstrainedMotion = shouldReduceMotion || isLowEndDevice;

  return (
    <div className="relative overflow-hidden min-h-screen pb-16 sm:pb-24">
      {!isLowEndDevice && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 -z-10 hidden size-[520px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl lg:block"
        />
      )}

      <div className="container-shell pt-8 sm:pt-16 space-y-10 sm:space-y-16">
        {/* HEADER HERO */}
        <motion.div
          initial={useConstrainedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, ease: "easeOut" }}
          className="mx-auto max-w-3xl text-center space-y-4 sm:space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs sm:text-sm font-bold text-primary shadow-xs">
            <Sparkles className="size-4 text-primary" aria-hidden="true" />
            <span>Product Capabilities</span>
          </div>

          <h1 className="text-3xl font-black tracking-tight sm:text-6xl text-foreground text-balance leading-tight">
            A careful path from source file to{" "}
            <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400 bg-clip-text text-transparent">
              clean CRM data
            </span>
          </h1>

          <p className="text-sm sm:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            {featureContent.intro}
          </p>
        </motion.div>

        {/* FEATURE GRID: COMPACT CARDS ON MOBILE */}
        <div className="grid gap-3.5 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3 items-stretch">
          {featureContent.items.map(([title, description, Icon], idx) => (
            <motion.div
              key={title}
              initial={useConstrainedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.32, delay: useConstrainedMotion ? 0 : idx * 0.03 }}
              className="flex flex-col h-full"
            >
              <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-xl sm:rounded-3xl border border-border/80 bg-card p-4 sm:p-7 shadow-xs sm:shadow-sm transition-all duration-200 hover:border-primary/40 lg:hover:shadow-lg">
                <div className="flex items-start gap-3 sm:flex-col sm:gap-0">
                  <div className="flex size-9 sm:size-12 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl border border-primary/20 bg-primary/10 text-primary shadow-xs transition-colors duration-200 group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-4.5 sm:size-6" aria-hidden="true" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h2 className="text-base sm:text-xl sm:mt-5 font-bold text-foreground tracking-tight group-hover:text-primary transition-colors truncate sm:whitespace-normal">
                      {title}
                    </h2>
                    <p className="mt-1 sm:mt-3 text-xs sm:text-base leading-relaxed text-muted-foreground">
                      {description}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* BOTTOM CALLOUT BANNER */}
        <motion.div
          initial={useConstrainedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.32 }}
          className="mx-auto max-w-4xl space-y-4 sm:space-y-5 rounded-2xl border border-border/80 bg-card p-6 text-center shadow-sm sm:rounded-3xl sm:p-10 lg:shadow-md"
        >
          <div className="mx-auto flex size-10 sm:size-12 items-center justify-center rounded-xl sm:rounded-2xl bg-primary/10 text-primary border border-primary/20 shadow-xs">
            <ShieldCheck className="size-5 sm:size-6" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-extrabold text-foreground sm:text-3xl text-balance">
            Ready to turn messy spreadsheets into clean CRM data?
          </h2>
          <p className="text-xs sm:text-base text-muted-foreground max-w-xl mx-auto">
            No credit card required. Free tier includes 100 exported rows every 30 days.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <AuthLauncher label="Start free with Google" />
            <Button asChild variant="outline" className="rounded-full px-6 py-2.5 font-semibold w-full sm:w-auto">
              <Link href="/pricing">
                View pricing & plans
                <ArrowRight className="ml-1.5 size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
