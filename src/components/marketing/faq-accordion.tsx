"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface FaqAccordionProps {
  items: readonly (readonly [string, string])[];
  className?: string;
  defaultOpenIndex?: number;
  idPrefix?: string;
}

export function FaqAccordion({ items, className, defaultOpenIndex, idPrefix = "faq" }: FaqAccordionProps) {
  const [openIndexes, setOpenIndexes] = React.useState<Set<number>>(() => {
    const initial = new Set<number>();
    if (typeof defaultOpenIndex === "number" && defaultOpenIndex >= 0) {
      initial.add(defaultOpenIndex);
    }
    return initial;
  });

  const toggleItem = (index: number) => {
    setOpenIndexes((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  return (
    <div className={cn("divide-y divide-border/40", className)}>
      {items.map(([question, answer], index) => {
        const isOpen = openIndexes.has(index);
        const itemId = `${idPrefix}-faq-item-${index}`;
        const contentId = `${idPrefix}-faq-content-${index}`;

        return (
          <div key={question} className="py-1.5 first:pt-0 last:pb-0">
            <h3>
              <button
                type="button"
                id={itemId}
                aria-expanded={isOpen}
                aria-controls={contentId}
                onClick={() => toggleItem(index)}
                className="flex w-full items-center justify-between gap-3 py-3 text-left font-semibold text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl group"
              >
                <span className="text-sm sm:text-base leading-snug font-bold group-hover:text-primary transition-colors">
                  {question}
                </span>
                <span className={cn(
                  "flex size-7 sm:size-8 shrink-0 items-center justify-center rounded-full bg-muted/60 text-muted-foreground transition-all duration-300 group-hover:bg-primary/10 group-hover:text-primary",
                  isOpen && "bg-primary/15 text-primary rotate-180"
                )}>
                  <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
                </span>
              </button>
            </h3>

            <div
              id={contentId}
              role="region"
              aria-labelledby={itemId}
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              )}
            >
              <div className="overflow-hidden">
                <p className="pb-3.5 pt-1 text-xs sm:text-sm leading-relaxed text-muted-foreground">
                  {answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
