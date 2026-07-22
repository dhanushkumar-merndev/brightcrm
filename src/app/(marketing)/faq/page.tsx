"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  HelpCircle,
  ShieldCheck,
  CreditCard,
  Sparkles,
  Layers,
  HardDrive,
  ArrowRight,
  ChevronDown,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import {
  FAQ_CATEGORIES,
  CATEGORIZED_FAQS,
} from "@/content/marketing/faq";
import { cn } from "@/lib/utils";
import { useLowEndDevice } from "@/lib/use-device-performance";

const CATEGORY_ICONS = {
  privacy: ShieldCheck,
  billing: CreditCard,
  ai: Sparkles,
  templates: Layers,
  analytics: HardDrive,
} as const;

export default function FaqPage() {
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [expandedCategories, setExpandedCategories] = React.useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    FAQ_CATEGORIES.forEach((cat, index) => {
      initial[cat.id] = index === 0;
    });
    return initial;
  });

  const shouldReduceMotion = useReducedMotion();
  const isLowEndDevice = useLowEndDevice();
  const useConstrainedMotion = shouldReduceMotion || isLowEndDevice;

  const toggleCategoryExpand = (catId: string) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [catId]: !prev[catId],
    }));
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Filter FAQs based on search query
  const filteredFaqs = React.useMemo(() => {
    return CATEGORIZED_FAQS.filter((faq) => {
      return (
        !normalizedQuery ||
        faq.question.toLowerCase().includes(normalizedQuery) ||
        faq.answer.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [normalizedQuery]);

  // Group filtered FAQs by category
  const categoriesToRender = React.useMemo(() => {
    return FAQ_CATEGORIES.map((cat) => {
      const items = filteredFaqs.filter((f) => f.category === cat.id);
      return {
        ...cat,
        items,
      };
    }).filter((cat) => cat.items.length > 0);
  }, [filteredFaqs]);

  return (
    <div className="relative overflow-hidden min-h-screen pb-16 sm:pb-24">
      <div className="container-shell pt-8 sm:pt-16 space-y-8 sm:space-y-12">
        {/* Main Hero Header Section */}
        <motion.div
          initial={useConstrainedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, ease: "easeOut" }}
          className="mx-auto max-w-3xl text-center space-y-4 sm:space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs sm:text-sm font-bold text-primary shadow-xs">
            <HelpCircle className="size-4 text-primary" aria-hidden="true" />
            <span>Categorized Help Center</span>
          </div>

          <h1 className="text-3xl font-black tracking-tight sm:text-6xl text-foreground text-balance leading-tight">
            Frequently Asked{" "}
            <span className="text-primary">
              Questions
            </span>
          </h1>

          <p className="text-sm sm:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Clear, categorized answers about spreadsheet parsing, privacy protection, AI mapping, and billing allowances.
          </p>
        </motion.div>

        {/* Search Input Bar */}
        <motion.div
          initial={useConstrainedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: useConstrainedMotion ? 0 : 0.06 }}
          className="mx-auto max-w-xl"
        >
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4.5 sm:size-5 text-muted-foreground" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions or keywords (e.g. privacy, XLSX)..."
              className="h-11 sm:h-13 w-full rounded-xl sm:rounded-2xl border border-border/80 bg-card pl-10 pr-10 text-xs sm:text-base text-foreground shadow-xs sm:shadow-sm transition-colors placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search query"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted/80 transition-colors"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </motion.div>

        {/* Categorized Accordion Sections */}
        <div className="mx-auto max-w-4xl space-y-3 sm:space-y-4">
          {categoriesToRender.length > 0 ? (
            categoriesToRender.map((category, idx) => {
              const Icon = CATEGORY_ICONS[category.id];
              const accordionItems = category.items.map(
                (item) => [item.question, item.answer] as const
              );
              const triggerId = `faq-category-${category.id}`;
              const contentId = `faq-category-content-${category.id}`;
              const isExpanded = expandedCategories[category.id] !== false;

              return (
                <motion.div
                  key={category.id}
                  initial={useConstrainedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.32, delay: useConstrainedMotion ? 0 : idx * 0.04 }}
	                  className={cn(
	                    "overflow-hidden rounded-xl border bg-card shadow-xs transition-colors duration-200 sm:rounded-2xl",
	                    isExpanded ? "border-border/90 ring-1 ring-primary/10" : "border-border/70 hover:border-primary/30"
	                  )}
                >
                  <h2>
                    <button
                      type="button"
                      id={triggerId}
                      aria-expanded={isExpanded}
                      aria-controls={contentId}
                      onClick={() => toggleCategoryExpand(category.id)}
	                      className={cn(
	                        "group flex w-full items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary sm:gap-4",
	                        isExpanded ? "p-4 sm:px-6 sm:py-5" : "px-4 py-3 sm:px-5 sm:py-4"
	                      )}
                    >
	                      <span className={cn(
	                        "flex shrink-0 items-center justify-center rounded-xl border shadow-xs transition-colors duration-200",
	                        isExpanded
	                          ? "size-9 bg-primary/10 text-primary border-primary/20 sm:size-11 sm:rounded-2xl"
	                          : "size-8 bg-secondary text-muted-foreground border-border/60 group-hover:bg-primary/10 group-hover:text-primary group-hover:border-primary/20 sm:size-9"
	                      )}>
	                        <Icon className={cn("sm:size-5", isExpanded ? "size-4.5" : "size-4")} aria-hidden="true" />
	                      </span>

                      <span className="min-w-0 flex-1">
	                        <span className={cn(
	                          "block font-extrabold tracking-tight text-foreground transition-colors group-hover:text-primary",
	                          isExpanded ? "text-base sm:text-xl" : "text-sm sm:text-lg"
	                        )}>
	                          {category.name}
	                        </span>
	                        <span className={cn(
	                          "mt-0.5 block truncate text-xs text-muted-foreground sm:whitespace-normal",
	                          isExpanded ? "sm:text-sm" : "sm:text-xs"
	                        )}>
	                          {category.description}
	                        </span>
	                      </span>

                      <span className={cn(
                        "flex size-7 sm:size-9 shrink-0 items-center justify-center rounded-full border border-border/60 bg-muted/50 text-muted-foreground transition-transform duration-300 group-hover:bg-primary/10 group-hover:text-primary",
                        isExpanded && "rotate-180 bg-primary/15 text-primary border-primary/30"
                      )}>
                        <ChevronDown className="size-4 sm:size-4.5" aria-hidden="true" />
                      </span>
                    </button>
                  </h2>

                  <div
                    id={contentId}
                    role="region"
                    aria-labelledby={triggerId}
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                      isExpanded ? "grid-rows-[1fr] opacity-100 border-t border-border/50" : "grid-rows-[0fr] opacity-0 pointer-events-none"
                    )}
                  >
                    <div className="overflow-hidden bg-card/40 p-4 sm:p-6">
                      <FaqAccordion
                        items={accordionItems}
                        defaultOpenIndex={0}
                        idPrefix={category.id}
                      />
                    </div>
                  </div>
                </motion.div>
              );
            })
          ) : (
            <motion.div
              key="empty-search"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4 rounded-2xl border border-dashed border-border/80 bg-card p-8 text-center sm:rounded-3xl"
            >
              <div className="mx-auto flex size-10 sm:size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                <Search className="size-5 sm:size-6" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold text-foreground">No questions found</h3>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
                We couldn&apos;t find any questions matching &ldquo;<span className="font-semibold text-foreground">{searchQuery}</span>&rdquo;.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSearchQuery("")}
                className="rounded-full px-5 py-2 text-xs font-bold"
              >
                Clear Search
              </Button>
            </motion.div>
          )}
        </div>

        {/* Dedicated Footer Callout Banner */}
        <motion.div
          initial={useConstrainedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.32 }}
          className="mx-auto max-w-4xl space-y-4 sm:space-y-5 rounded-2xl border border-border/80 bg-card p-6 text-center shadow-sm sm:rounded-3xl sm:p-10 lg:shadow-md"
        >
          <div className="mx-auto flex size-10 sm:size-12 items-center justify-center rounded-xl sm:rounded-2xl bg-primary/10 text-primary border border-primary/20 shadow-xs">
            <HelpCircle className="size-5 sm:size-6" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-extrabold text-foreground sm:text-3xl text-balance">
            Still have questions about Bright CRM?
          </h2>
          <p className="text-xs sm:text-base text-muted-foreground max-w-xl mx-auto">
            Read our privacy commitments or get started with your free export allowance today.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Button asChild variant="outline" className="rounded-full px-6 py-2.5 font-semibold w-full sm:w-auto">
              <Link href="/privacy">Read Privacy Terms</Link>
            </Button>
            <Button asChild className="rounded-full px-6 py-2.5 font-semibold shadow-md w-full sm:w-auto">
              <Link href="/login">
                Get Started Free
                <ArrowRight className="ml-1.5 size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
