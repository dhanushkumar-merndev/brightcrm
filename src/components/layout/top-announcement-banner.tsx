"use client";

import * as React from "react";
import Link from "next/link";
import { X, ArrowRight, ShieldCheck } from "lucide-react";

export function TopAnnouncementBanner() {
  const [isVisible, setIsVisible] = React.useState(true);

  if (!isVisible) return null;

  return (
    <div className="relative z-50 border-b border-primary/20 bg-gradient-to-r from-primary/10 via-indigo-500/10 to-emerald-500/10 text-foreground overflow-hidden">
      <div className="w-full max-w-full px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 py-2 text-xs sm:text-sm font-medium min-w-0">
        <div className="flex flex-1 min-w-0 items-center justify-center gap-1.5 sm:gap-2 text-center">
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-primary shrink-0 border border-primary/20">
            <ShieldCheck className="size-3" /> 100% Private
          </span>
          <span className="truncate text-muted-foreground sm:text-foreground text-[11px] sm:text-xs">
            Your spreadsheet data stays on your device. Zero cloud uploads.
          </span>
          <Link
            href="/privacy"
            className="inline-flex items-center gap-0.5 sm:gap-1 font-bold text-primary hover:underline shrink-0 ml-1 text-xs"
          >
            <span>Learn how</span>
            <ArrowRight className="size-3" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setIsVisible(false)}
          aria-label="Dismiss banner"
          className="rounded-lg p-1 text-muted-foreground hover:bg-card hover:text-foreground transition-colors shrink-0 focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <X className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
