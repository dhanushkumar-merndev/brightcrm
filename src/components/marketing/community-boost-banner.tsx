"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Sparkles, Users, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AuthLauncher } from "@/components/auth/auth-launcher";
import { PRICING_CONTENT } from "@/content/marketing/pricing";
import { useLowEndDevice } from "@/lib/use-device-performance";

export function CommunityBoostBanner() {
  const shouldReduceMotion = useReducedMotion();
  const isLowEndDevice = useLowEndDevice();
  const useConstrainedMotion = shouldReduceMotion || isLowEndDevice;
  const content = PRICING_CONTENT.communityBoost;

  return (
    <motion.div
      initial={useConstrainedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.32, ease: "easeOut" }}
      className="relative overflow-hidden rounded-2xl border border-primary/20 bg-card p-6 shadow-sm transition-colors duration-200 hover:border-primary/40 sm:rounded-3xl sm:p-8 lg:hover:shadow-md"
    >
      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4 sm:gap-5">
          <div className="flex size-12 sm:size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-inner">
            <Users className="size-6 sm:size-7" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="border border-primary/40 bg-primary/10 text-primary font-semibold">
                <Sparkles className="mr-1 size-3.5" aria-hidden="true" />
                {content.badge}
              </Badge>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <ShieldCheck className="size-3.5 text-emerald-500" aria-hidden="true" />
                One-time claim per account
              </span>
            </div>

            <h3 className="text-xl font-bold tracking-tight sm:text-2xl text-foreground">
              {content.title}
            </h3>

            <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-muted-foreground">
              {content.description}
            </p>
          </div>
        </div>

        <div className="shrink-0 pt-2 lg:pt-0">
          <AuthLauncher label={content.cta} />
        </div>
      </div>
    </motion.div>
  );
}
