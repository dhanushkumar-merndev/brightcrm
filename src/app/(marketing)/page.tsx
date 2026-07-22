"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ShieldCheck,
  Database,
  Sparkles,
  Zap,
} from "lucide-react";
import { AuthLauncher } from "@/components/auth/auth-launcher";
import { Card, CardContent } from "@/components/ui/card";
import { homeContent } from "@/content/marketing/home";
import { WorkflowSection } from "@/components/marketing/workflow-section";
import { HeroSection } from "@/components/marketing/hero";
import { useLowEndDevice } from "@/lib/use-device-performance";

export default function HomePage() {
  const shouldReduceMotion = useReducedMotion();
  const isLowEndDevice = useLowEndDevice();
  const useConstrainedMotion = shouldReduceMotion || isLowEndDevice;

  return (
    <div className="relative overflow-hidden min-h-screen">
      {/* Top Ambient Glow Background Graphic */}
      {!isLowEndDevice && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 -z-10 hidden size-[520px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl lg:block"
        />
      )}

      {/* 1. HERO SECTION */}
      <HeroSection />

      {/* 2. WORKFLOW SECTION */}
      <WorkflowSection />

      {/* 3. FEATURES & PRIVACY HIGHLIGHT SECTION */}
      <section className="border-t border-border/60 bg-gradient-to-b from-card/40 via-background to-card/40 py-20 sm:py-28">
        <div className="container-shell space-y-14">
          <motion.div
            initial={useConstrainedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.32 }}
            className="mx-auto max-w-2xl text-center space-y-4"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs sm:text-sm font-bold text-primary shadow-xs">
              <Zap className="size-3.5 fill-primary text-primary" /> Powerful Capabilities
            </div>
            <h2 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl text-foreground">
              Engineered for data accuracy & privacy
            </h2>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-3 items-stretch">
            {homeContent.features.map(({ title, description, icon: Icon }, idx) => (
              <motion.div
                key={title}
                initial={useConstrainedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.32, delay: useConstrainedMotion ? 0 : idx * 0.04 }}
                className="flex flex-col h-full"
              >
                <Card className="group relative flex h-full flex-col overflow-hidden rounded-2xl border-border/80 bg-card transition-colors duration-200 hover:border-primary/50 sm:rounded-3xl lg:hover:shadow-md">
                  <CardContent className="p-7">
                    <div className="flex size-12 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary shadow-xs transition-colors duration-200 group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon aria-hidden="true" className="size-6" />
                    </div>
                    <h3 className="mt-5 text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                      {title}
                    </h3>
                    <p className="mt-3 text-sm sm:text-base leading-relaxed text-muted-foreground">
                      {description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Privacy vs Analytics Breakdown Card */}
          <motion.div
            initial={useConstrainedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.32 }}
            className="grid gap-8 rounded-2xl border border-border/80 bg-card p-7 shadow-sm sm:rounded-3xl sm:p-10 lg:grid-cols-2 lg:shadow-md"
          >
            <div className="flex flex-col justify-between space-y-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-bold text-emerald-400">
                  <ShieldCheck aria-hidden="true" className="size-3.5" />
                  Private by default
                </span>
                <h3 className="mt-4 text-2xl sm:text-3xl font-extrabold text-foreground">
                  Processing stays on your device
                </h3>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-muted-foreground">
                  Original files, rejected rows, and generated exports are processed strictly on your browser and are never sent to server storage for Free, Community Boost, Starter, or Business.
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-border/80 pt-8 lg:pt-0 lg:pl-10 space-y-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-bold text-primary">
                  <Database aria-hidden="true" className="size-3.5" />
                  Explicit & optional
                </span>
                <h3 className="mt-4 text-2xl sm:text-3xl font-extrabold text-foreground">
                  Analytics storage is a separate choice
                </h3>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-muted-foreground">
                  Only cleaned Analytics data is saved when an Analytics Custom plan user explicitly chooses <strong className="text-foreground font-semibold">Save to Analytics</strong>, reviews the row count and expected storage charge, and confirms.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4. FINAL CALL TO ACTION BANNER */}
      <section className="container-shell pb-20 sm:pb-28">
        <motion.div
          initial={useConstrainedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.32 }}
          className="relative overflow-hidden mx-auto max-w-4xl space-y-6 rounded-2xl border border-border/80 bg-card p-8 text-center shadow-lg sm:rounded-3xl sm:p-12 lg:shadow-xl"
        >
          {/* Ambient Card Background Glow */}
          {!isLowEndDevice && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -z-10 size-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-3xl"
            />
          )}

          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary border border-primary/20 shadow-xs">
            <Sparkles className="size-6 text-primary" aria-hidden="true" />
          </div>

          <h2 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl text-foreground">
            Make your next CRM import the clean one.
          </h2>

          <p className="mx-auto max-w-xl text-sm sm:text-base text-muted-foreground leading-relaxed">
            Inspect for free, keep the source private, and approve every mapping before anything changes.
          </p>

          <div className="pt-2 flex justify-center">
            <AuthLauncher label="Start free with Google" />
          </div>
        </motion.div>
      </section>
    </div>
  );
}
