"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  FileSearch,
  WandSparkles,
  ShieldCheck,
  Rows3,
  Download,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  CheckCircle2,
  FileSpreadsheet,
  ArrowRight,
  Shield,
  Check,
  Lock,
  Sliders,
  FileCheck2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { homeContent } from "@/content/marketing/home";
import { useLowEndDevice } from "@/lib/use-device-performance";

const STEP_DURATION_MS = 4500;

const WORKFLOW_STEPS = [
  {
    id: "choose-file",
    stepNumber: "01",
    urlPath: "app.brightcrm.com/workflow/01-choose-file",
    title: homeContent.workflow[0].title,
    subtitle: "Select & Inspect Spreadsheets",
    description: "Support for CSV, TSV, TXT, XLSX, XLS, and ODS files. Inspect headers, sheet names, and total row counts before processing.",
    icon: FileSearch,
    highlights: [
      "Auto-detects header row & text encoding",
      "Multi-sheet inspection for XLSX workbooks",
      "Local file integrity & safe format verification",
    ],
    visualDemo: (
      <div className="space-y-4 rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:p-6">
        <div className="flex items-center justify-between border-b border-border/40 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary border border-primary/20">
              <FileSpreadsheet className="size-4" />
            </div>
            <div>
              <p className="font-bold text-xs sm:text-sm text-foreground">q3_leads_dataset.xlsx</p>
              <p className="text-[11px] text-muted-foreground">Sheet 1 • 2.4 MB</p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
            Parsed Locally
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
          <div className="rounded-xl border border-border/50 bg-background/60 p-2.5 sm:p-3">
            <p className="text-muted-foreground text-[11px]">Total Rows</p>
            <p className="text-sm sm:text-base font-extrabold text-foreground mt-0.5">14,250</p>
          </div>
          <div className="rounded-xl border border-border/50 bg-background/60 p-2.5 sm:p-3">
            <p className="text-muted-foreground text-[11px]">Detected Columns</p>
            <p className="text-sm sm:text-base font-extrabold text-foreground mt-0.5">12</p>
          </div>
          <div className="rounded-xl border border-border/50 bg-background/60 p-2.5 sm:p-3">
            <p className="text-muted-foreground text-[11px]">File Format</p>
            <p className="text-sm sm:text-base font-extrabold text-primary mt-0.5">XLSX</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "map-columns",
    stepNumber: "02",
    urlPath: "app.brightcrm.com/workflow/02-map-columns",
    title: homeContent.workflow[1].title,
    subtitle: "AI Column Auto-Mapping",
    description: "AI suggests matching columns based on header names and sample patterns. You maintain 100% control to confirm or adjust every field.",
    icon: WandSparkles,
    highlights: [
      "Privacy-masked AI field suggestions",
      "Save reusable CRM mapping presets",
      "Manual override always available",
    ],
    visualDemo: (
      <div className="space-y-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:p-6">
        <div className="flex items-center justify-between pb-1">
          <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Source Header</span>
          <span className="text-[11px] font-bold text-primary uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="size-3 text-primary" /> Target CRM Field
          </span>
        </div>
        {[
          { source: "Full Name", target: "name" },
          { source: "Contact Phone", target: "mobile" },
          { source: "Email Address", target: "email" },
        ].map((item) => (
          <div key={item.source} className="flex items-center justify-between rounded-xl border border-border/50 bg-background/60 px-3.5 py-2.5 text-xs">
            <span className="font-medium text-foreground truncate max-w-[110px] sm:max-w-none">{item.source}</span>
            <ArrowRight className="size-3.5 text-primary shrink-0 mx-1" />
            <span className="font-bold text-primary bg-primary/10 px-2.5 py-0.5 rounded-md border border-primary/20 shrink-0">{item.target}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "clean-privately",
    stepNumber: "03",
    urlPath: "app.brightcrm.com/workflow/03-clean-privately",
    title: homeContent.workflow[2].title,
    subtitle: "In-Browser Privacy Engine",
    description: "Cleaning, validation, normalization, and deduplication run entirely in client-side Web Workers. Your data never touches a remote server.",
    icon: ShieldCheck,
    highlights: [
      "Zero cloud storage on standard plans",
      "Isolated client Web Worker execution",
      "Safe memory management & crash protection",
    ],
    visualDemo: (
      <div className="space-y-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 shrink-0">
            <Shield className="size-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">Device Isolation Active</p>
            <p className="text-xs text-muted-foreground">Processed inside client Web Worker</p>
          </div>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-emerald-500/20 bg-background/70 p-3 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          <span className="flex items-center gap-1.5 truncate">
            <CheckCircle2 className="size-4 shrink-0" /> 0 Bytes Uploaded
          </span>
          <span className="text-muted-foreground font-normal shrink-0">Private & Local</span>
        </div>
      </div>
    ),
  },
  {
    id: "review-results",
    stepNumber: "04",
    urlPath: "app.brightcrm.com/workflow/04-review-results",
    title: homeContent.workflow[3].title,
    subtitle: "Quality Audit & Filters",
    description: "Inspect valid entries, missing required fields, malformed phone/email formats, and duplicate records with clear side-by-side row filters.",
    icon: Rows3,
    highlights: [
      "Filter by Valid, Missing, or Duplicates",
      "In-line error highlighting & inspection",
      "Re-validate with one click",
    ],
    visualDemo: (
      <div className="space-y-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:p-6">
        <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Quality Audit Summary</p>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">✓ Valid Records</span>
            <span className="font-bold text-foreground">13,980 rows</span>
          </div>
          <div className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <span className="font-semibold text-amber-600 dark:text-amber-400">! Duplicates</span>
            <span className="font-bold text-foreground">240 rows</span>
          </div>
          <div className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20">
            <span className="font-semibold text-rose-600 dark:text-rose-400">✕ Skipped</span>
            <span className="font-bold text-foreground">30 rows</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "export",
    stepNumber: "05",
    urlPath: "app.brightcrm.com/workflow/05-export",
    title: homeContent.workflow[4].title,
    subtitle: "Instant CRM File Download",
    description: "Export clean, standard CRM-ready CSV or XLSX files locally from your device memory. Download as many times as needed within your allowance.",
    icon: Download,
    highlights: [
      "Local Blob file instant generation",
      "Exact CRM column & type alignment",
      "Zero file retention on remote servers",
    ],
    visualDemo: (
      <div className="space-y-4 rounded-2xl border border-primary/30 bg-primary/5 p-4 shadow-sm sm:p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20 shrink-0">
              <FileCheck2 className="size-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground truncate max-w-[150px] sm:max-w-none">crm_ready_export.xlsx</p>
              <p className="text-xs text-muted-foreground">13,980 clean rows ready</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1 rounded-xl bg-primary px-3 py-2.5 text-center text-xs font-bold text-primary-foreground shadow-md">
            Download .XLSX
          </div>
          <div className="rounded-xl border border-border bg-card px-3 py-2.5 text-center text-xs font-semibold text-foreground">
            Download .CSV
          </div>
        </div>
      </div>
    ),
  },
];

export function WorkflowSection() {
  const shouldReduceMotion = useReducedMotion();
  const isLowEndDevice = useLowEndDevice();
  const useConstrainedMotion = shouldReduceMotion || isLowEndDevice;
  const [activeStep, setActiveStep] = React.useState(0);
  const [isVisible, setIsVisible] = React.useState(false);
  const [isDocumentVisible, setIsDocumentVisible] = React.useState(true);
  const sectionRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    const updateDocumentVisibility = () => {
      setIsDocumentVisible(!document.hidden);
    };

    updateDocumentVisibility();
    document.addEventListener("visibilitychange", updateDocumentVisibility);

    return () => {
      document.removeEventListener("visibilitychange", updateDocumentVisibility);
    };
  }, []);

  // Reliable Auto-rotation timer (never gets stuck when mouse hovers over section)
  React.useEffect(() => {
    if (useConstrainedMotion || !isVisible || !isDocumentVisible) return;

    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % WORKFLOW_STEPS.length);
    }, STEP_DURATION_MS);

    return () => clearInterval(interval);
  }, [isDocumentVisible, isVisible, useConstrainedMotion]);

  const currentStep = WORKFLOW_STEPS[activeStep];
  const StepIcon = currentStep.icon;

  return (
    <section ref={sectionRef} id="workflow" className="container-shell py-16 sm:py-24 space-y-10 sm:space-y-14">
      {/* Header */}
      <motion.div
        initial={useConstrainedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.32 }}
        className="mx-auto max-w-2xl text-center space-y-4"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs sm:text-sm font-bold text-primary shadow-xs">
          <Sliders className="size-3.5" /> Five Clear Steps
        </div>
        <h2 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl text-foreground">
          From messy columns to an import-ready file
        </h2>
        <p className="text-muted-foreground text-base sm:text-lg leading-relaxed">
          Clean, validate, and format your lead lists right inside your browser.
        </p>
      </motion.div>

      {/* Stepper Progress & Mac Window Container */}
      <div className="relative max-w-5xl mx-auto space-y-6 sm:space-y-8">
        {/* MOBILE PILL STEPPER RIBBON (Under 640px) */}
        <div className="flex sm:hidden overflow-x-auto gap-2.5 pb-2 pt-1 scrollbar-none snap-x px-1">
          {WORKFLOW_STEPS.map((step, index) => {
            const isActive = index === activeStep;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveStep(index)}
                className={cn(
                  "relative overflow-hidden snap-center shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold border transition-all duration-200",
                  isActive
                    ? "bg-card text-foreground border-primary ring-2 ring-primary/20 shadow-sm"
                    : "bg-card text-muted-foreground border-border/80 hover:bg-card/90"
                )}
              >
                {/* Blue Water Fill Progress Overlay Background */}
                {isActive && !useConstrainedMotion && isVisible && (
                  <motion.div
                    key={`mobile-progress-bg-${activeStep}`}
                    className="absolute inset-0 bg-primary/20 dark:bg-primary/30 pointer-events-none rounded-full"
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: STEP_DURATION_MS / 1000, ease: "linear" }}
                  />
                )}
                <span className={cn(
                  "size-4.5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 relative z-10 transition-colors",
                  isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                )}>
                  {step.stepNumber}
                </span>
                <span className="relative z-10 font-bold">{step.title}</span>
              </button>
            );
          })}
        </div>

        {/* DESKTOP & TABLET STEPPER PROGRESS TICK BAR (640px and above) */}
        <div className="hidden sm:block relative">
          {/* Progress Connecting Line Track */}
          <div className="absolute top-[24px] left-[10%] right-[10%] h-1 bg-border/70 rounded-full z-0 pointer-events-none">
            <motion.div
              className="h-full bg-gradient-to-r from-primary via-indigo-500 to-emerald-400 rounded-full"
              initial={false}
              animate={{
                width: `${(activeStep / (WORKFLOW_STEPS.length - 1)) * 100}%`,
              }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
            />
          </div>

          {/* Step Tick Nodes */}
          <div className="relative z-10 grid grid-cols-5 gap-2 items-start text-center">
            {WORKFLOW_STEPS.map((step, index) => {
              const isCompleted = index < activeStep;
              const isActive = index === activeStep;

              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveStep(index)}
                  className="group flex flex-col items-center space-y-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl py-1 transition-all"
                >
                  {/* Step Circle Node with Animated Border Ring */}
                  <div className="relative flex items-center justify-center size-12">
                    {/* Active Countdown Border Animation */}
                    {isActive && !useConstrainedMotion && isVisible && (
                      <svg
                        aria-hidden="true"
                        className="absolute inset-0 size-12 -rotate-90 pointer-events-none z-20"
                        viewBox="0 0 48 48"
                      >
                        <circle
                          cx="24"
                          cy="24"
                          r="21"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          className="text-primary/20"
                        />
                        <motion.circle
                          key={`step-border-${activeStep}`}
                          cx="24"
                          cy="24"
                          r="21"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          className="text-primary"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: STEP_DURATION_MS / 1000, ease: "linear" }}
                        />
                      </svg>
                    )}

                    <div
                      className={cn(
                        "flex size-9 items-center justify-center rounded-full border text-xs font-bold transition-all duration-300 shadow-sm relative z-10",
                        isCompleted
                          ? "bg-primary text-primary-foreground border-primary"
                          : isActive
                          ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/30"
                          : "bg-card text-muted-foreground border-border/80 group-hover:border-primary/40 group-hover:text-foreground"
                      )}
                    >
                      {isCompleted ? (
                        <Check className="size-4 stroke-[3]" />
                      ) : (
                        <span>{step.stepNumber}</span>
                      )}
                    </div>
                  </div>

                  {/* Step Label */}
                  <div className="space-y-0.5 w-full">
                    <span
                      className={cn(
                        "text-[10px] font-black uppercase tracking-widest block transition-colors",
                        isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                      )}
                    >
                      Step {step.stepNumber}
                    </span>
                    <p
                      className={cn(
                        "text-xs font-semibold truncate max-w-[110px] mx-auto transition-colors",
                        isActive ? "text-foreground font-bold" : "text-muted-foreground group-hover:text-foreground"
                      )}
                    >
                      {step.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* macOS BROWSER WINDOW MOCKUP CONTAINER */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xl sm:rounded-3xl backdrop-blur-xl">
          {/* macOS Window Header Bar */}
          <div className="flex items-center justify-between border-b border-border/60 bg-card/90 px-4 sm:px-6 py-3 select-none shrink-0">
            {/* Left Traffic Light Buttons */}
            <div className="flex items-center gap-2">
              <span className="size-3 rounded-full bg-[#FF5F56] border border-black/10 inline-block" />
              <span className="size-3 rounded-full bg-[#FFBD2E] border border-black/10 inline-block" />
              <span className="size-3 rounded-full bg-[#27C93F] border border-black/10 inline-block" />
            </div>

            {/* Center Browser URL / Address Bar */}
            <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-background/60 px-3 py-1.5 text-xs text-muted-foreground max-w-[200px] sm:max-w-md w-full mx-2 shadow-inner">
              <Lock className="size-3 sm:size-3.5 text-emerald-500 shrink-0" />
              <span className="truncate font-mono text-[10px] sm:text-xs text-foreground/80">
                https://{currentStep.urlPath}
              </span>
            </div>

            {/* Right Status Badge */}
            <div className="hidden md:flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
              <ShieldCheck className="size-3.5" />
              <span>Private Browser Session</span>
            </div>
          </div>

          {/* Window Content Area */}
          <div className="p-6 sm:p-8 lg:p-10 flex-1 overflow-hidden">
            <motion.div
              key={currentStep.id}
              initial={useConstrainedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="grid gap-6 sm:gap-8 lg:grid-cols-12 items-center"
            >
              {/* Left Details Column */}
              <div className="space-y-4 sm:space-y-5 lg:col-span-7">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                    Step {currentStep.stepNumber} of 05
                  </span>
                  <span className="text-xs font-semibold text-muted-foreground">
                    {currentStep.subtitle}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl sm:text-3xl font-extrabold text-foreground tracking-tight flex items-center gap-3">
                    <span className="flex size-8 sm:size-9 items-center justify-center rounded-xl bg-primary/15 text-primary border border-primary/20 shrink-0">
                      <StepIcon className="size-4 sm:size-5" />
                    </span>
                    {currentStep.title}
                  </h3>
                  <p className="text-xs sm:text-base leading-relaxed text-muted-foreground max-w-xl">
                    {currentStep.description}
                  </p>
                </div>

                {/* Highlights Checklist */}
                <ul className="space-y-2 pt-1">
                  {currentStep.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-foreground">
                      <span className="flex size-4.5 sm:size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        <Check className="size-3 sm:size-3.5" />
                      </span>
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>

                {/* Navigation Buttons */}
                <div className="flex items-center gap-3 pt-2 sm:pt-3">
                  <button
                    type="button"
                    disabled={activeStep === 0}
                    onClick={() => setActiveStep((prev) => Math.max(0, prev - 1))}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-background/80 px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-card hover:border-primary/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shadow-xs disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-background/80 disabled:hover:border-border/80"
                  >
                    <ChevronLeft className="size-4" /> Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveStep((prev) => (prev + 1) % WORKFLOW_STEPS.length)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {activeStep === WORKFLOW_STEPS.length - 1 ? "Restart Tour" : "Next Step"}{" "}
                    <ChevronRight className="size-4" />
                  </button>
                </div>
              </div>

              {/* Right Visual Demo Window */}
              <div className="lg:col-span-5">
                <div className="relative rounded-2xl border border-border/60 bg-background/50 p-2 sm:p-4 shadow-inner">
                  {currentStep.visualDemo}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
