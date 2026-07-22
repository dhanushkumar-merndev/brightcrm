"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronRight,
  LockKeyhole,
  Sparkles,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { AuthLauncher } from "@/components/auth/auth-launcher";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { homeContent } from "@/content/marketing/home";
import { useLowEndDevice } from "@/lib/use-device-performance";
import { cn } from "@/lib/utils";

const MAPPING_ROWS = [
  { source: "Customer Name", destination: "name", tag: "Trim & Capitalize" },
  { source: "Mobile Number", destination: "mobile", tag: "+91 Formatted" },
  { source: "Email Address", destination: "email", tag: "Validated" },
  { source: "Lead Created Date", destination: "created_at", tag: "ISO 8601 Date" },
] as const;

export function MappingDemo() {
  const isLowEndDevice = useLowEndDevice();

  return (
    <div
      data-placeholder-id="hero-mapping-demo"
      data-future-path="/placeholders/hero-mapping-demo.webp"
      aria-label="Live column mapping demonstration"
      className="relative mx-auto w-full max-w-xl lg:max-w-none"
    >
      {/* Single Subtle Blue Background Glow */}
      {!isLowEndDevice && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-4 hidden rounded-3xl bg-primary/10 blur-2xl sm:block"
        />
      )}

      {/* Main Glassmorphic Demo Window */}
      <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-card shadow-lg sm:rounded-3xl lg:shadow-xl">
        {/* Header bar */}
        <div className="flex items-center justify-between border-b border-border/60 bg-card/90 px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="size-2.5 rounded-full bg-[#FF5F56] border border-black/10 inline-block" />
              <span className="size-2.5 rounded-full bg-[#FFBD2E] border border-black/10 inline-block" />
              <span className="size-2.5 rounded-full bg-[#27C93F] border border-black/10 inline-block" />
            </div>
            <div className="h-4 w-px bg-border/60 mx-1 hidden sm:block" />
            <div className="flex items-center gap-2">
              <div className="flex size-3.5 items-center justify-center rounded-full bg-emerald-500/20">
                <span className="size-1.5 rounded-full bg-emerald-400" />
              </div>
              <div>
                <p className="font-bold text-xs sm:text-sm text-foreground">AI Column Mapping</p>
                <p className="text-[11px] text-muted-foreground">4 columns mapped automatically</p>
              </div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary shadow-xs">
            <Sparkles className="size-3 text-primary" aria-hidden="true" />
            Safe AI
          </span>
        </div>

        {/* Mapped Rows */}
        <CardContent className="space-y-3 p-5 sm:p-6 bg-card/40">
          {MAPPING_ROWS.map((row, index) => (
            <div
              key={row.source}
              className="group relative flex flex-col gap-2 rounded-2xl border border-border/60 bg-card/90 p-3.5 text-xs shadow-xs transition-colors duration-200 hover:border-primary/40 sm:text-sm lg:hover:shadow-md"
            >
              <div className="grid grid-cols-[1fr_auto_1fr_auto] items-center gap-2.5">
                <span className="truncate font-semibold text-muted-foreground group-hover:text-foreground transition-colors">
                  {row.source}
                </span>
                <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground/60" />
                <strong className="truncate font-bold text-foreground">{row.destination}</strong>
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                  <Check aria-label="Mapped" className="size-3 stroke-[3]" />
                </span>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-border/40 text-[11px]">
                <span className="font-semibold text-primary/90 bg-primary/10 px-2 py-0.5 rounded-md border border-primary/15">
                  {row.tag}
                </span>
                <span className="font-bold text-emerald-500">
                  {98 - index * 2}% confidence
                </span>
              </div>
            </div>
          ))}
        </CardContent>

        {/* Footer bar */}
        <div className="flex items-center justify-between border-t border-border/60 bg-card/90 px-6 py-3.5 text-xs sm:text-sm font-medium">
          <span className="flex items-center gap-2 text-muted-foreground">
            <ShieldCheck aria-hidden="true" className="size-4 text-emerald-400" />
            Cleaned on your device
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/20">
            <Zap className="size-3 text-emerald-400 fill-emerald-400" />
            96% confidence
          </span>
        </div>
      </div>
    </div>
  );
}

export function PrivacyMarquee() {
  const shouldReduceMotion = useReducedMotion();
  const isLowEndDevice = useLowEndDevice();
  const useConstrainedMotion = shouldReduceMotion || isLowEndDevice;
  const privacyItems = homeContent.privacy;

  const duplicatedItems = React.useMemo(
    () => [...privacyItems, ...privacyItems, ...privacyItems],
    [privacyItems]
  );

  return (
    <section
      aria-label="Privacy commitments"
      className="group relative overflow-hidden border-y border-border/60 bg-card py-4 select-none"
    >
      {/* Edge gradient masks for seamless fade out */}
      <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-20 sm:w-32 bg-gradient-to-r from-background to-transparent z-10" />
      <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-20 sm:w-32 bg-gradient-to-l from-background to-transparent z-10" />

      <div className="flex w-full overflow-hidden">
        <div
          className={cn(
            "flex shrink-0 items-center gap-8 sm:gap-12 whitespace-nowrap cursor-pointer",
            !useConstrainedMotion && "animate-marquee"
          )}
        >
          {duplicatedItems.map((item, idx) => (
            <div
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-3 text-xs sm:text-sm font-bold text-foreground transition-opacity hover:opacity-80"
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 shadow-xs">
                <LockKeyhole aria-hidden="true" className="size-3.5" />
              </span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function useMarketingHeaderHeight() {
  const [headerHeight, setHeaderHeight] = React.useState(0);

  React.useEffect(() => {
    const header = document.querySelector<HTMLElement>("[data-marketing-header]");

    if (!header) return;

    const updateHeaderHeight = () => {
      setHeaderHeight(Math.ceil(header.getBoundingClientRect().height));
    };

    const frameId = requestAnimationFrame(updateHeaderHeight);
    const observer = new ResizeObserver(updateHeaderHeight);
    observer.observe(header);
    window.addEventListener("resize", updateHeaderHeight);

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      window.removeEventListener("resize", updateHeaderHeight);
    };
  }, []);

  return headerHeight;
}

export function HeroSection() {
  const shouldReduceMotion = useReducedMotion();
  const isLowEndDevice = useLowEndDevice();
  const useConstrainedMotion = shouldReduceMotion || isLowEndDevice;
  const headerHeight = useMarketingHeaderHeight();
  const heroMinHeight = headerHeight > 0
    ? `calc(100svh - ${headerHeight}px)`
    : "calc(100svh - 4.5rem)";

  return (
    <section
      className="relative flex flex-col overflow-hidden pb-0 pt-8 sm:pt-12 lg:pt-16"
      style={{ minHeight: heroMinHeight }}
    >
      <div className="container-shell grid flex-1 items-center gap-10 pb-10 sm:pb-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
        {/* Left Text & Action Column */}
        <motion.div
          initial={useConstrainedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, ease: "easeOut" }}
          className="flex flex-col items-start space-y-6"
        >
          <div className="hidden sm:inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs sm:text-sm font-bold text-primary shadow-xs">
            <Sparkles className="size-4 text-primary" aria-hidden="true" />
            <span>{homeContent.eyebrow}</span>
          </div>

          <h1 className="max-w-3xl text-balance text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl text-foreground">
            Turn messy spreadsheets into{" "}
            <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400 bg-clip-text text-transparent">
              CRM-ready data.
            </span>
          </h1>

          <p className="max-w-2xl text-base sm:text-xl text-muted-foreground leading-relaxed font-normal">
            {homeContent.supporting}
          </p>

          <div className="pt-1 flex w-full flex-col gap-3.5 sm:w-auto sm:flex-row sm:items-center">
            <AuthLauncher label="Start free with Google" />
            <Button asChild variant="outline" size="lg" className="rounded-full px-6 border-border/80">
              <Link href="#workflow" className="flex items-center gap-2 font-semibold">
                See how it works <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </Button>
          </div>

          <p className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground/90 font-medium pt-1">
            <ShieldCheck aria-hidden="true" className="size-4 text-emerald-400 shrink-0" />
            No credit card required · Manual mapping always available
          </p>
        </motion.div>

        {/* Right Mapping Demo Column */}
        <motion.div
          initial={useConstrainedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.36, delay: 0.06, ease: "easeOut" }}
        >
          <MappingDemo />
        </motion.div>
      </div>

      {/* Privacy Marquee Strip */}
      <div className="w-full">
        <PrivacyMarquee />
      </div>
    </section>
  );
}
