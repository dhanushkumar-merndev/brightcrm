"use client";

import { useState } from "react";
import { CheckCircle2, HeartHandshake, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CommunityClaim() {
  const [accepted, setAccepted] = useState(false);
  const [status, setStatus] = useState<string>();
  const [pending, setPending] = useState(false);

  async function claim() {
    setPending(true);
    setStatus(undefined);
    try {
      const response = await fetch("/api/community/claim", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "Idempotency-Key": crypto.randomUUID(),
        },
        body: JSON.stringify({ supporterDeclaration: true }),
      });
      const body = await response.json();
      setStatus(
        response.ok
          ? "Community Boost is now active! Your 1,000 row allowance is unlocked."
          : body.error?.message ?? "Claim could not be completed at this time."
      );
    } catch {
      setStatus("Claim request failed. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="rounded-2xl sm:rounded-3xl border border-border/80 bg-card p-6 sm:p-8 shadow-xs space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary border border-primary/20 shadow-xs">
          <HeartHandshake className="size-6" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-xl font-extrabold text-foreground tracking-tight">Transparent Supporter Claim</h2>
          <p className="text-xs text-muted-foreground">One claim per Google account · No credentials required</p>
        </div>
      </div>

      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 text-xs sm:text-sm leading-relaxed text-muted-foreground space-y-2">
        <p className="font-semibold text-foreground">What Community Boost unlocks:</p>
        <div className="grid gap-2 sm:grid-cols-2 pt-1">
          <div className="flex items-center gap-2 font-bold text-foreground">
            <Zap className="size-4 text-emerald-400 shrink-0" />
            <span>1,000 exported rows left</span>
          </div>
          <div className="flex items-center gap-2 font-bold text-foreground">
            <Sparkles className="size-4 text-primary shrink-0" />
            <span>25 AI mapping suggestions available</span>
          </div>
        </div>
      </div>

      <label className="flex items-start gap-3 rounded-2xl border border-border/80 bg-card/60 p-4 text-xs sm:text-sm cursor-pointer transition-colors hover:border-primary/40">
        <input
          type="checkbox"
          checked={accepted}
          onChange={(event) => setAccepted(event.target.checked)}
          className="mt-0.5 size-4 rounded border-border text-primary focus:ring-primary"
        />
        <span className="leading-relaxed text-muted-foreground">
          I confirm I choose to support Bright CRM. I understand no social passwords, tokens, cookies, screenshots, or private information are requested.
        </span>
      </label>

      <div className="pt-2">
        <Button
          onClick={claim}
          disabled={!accepted || pending}
          className="w-full sm:w-auto rounded-full px-8 py-3 font-bold shadow-md shadow-primary/20"
        >
          {pending ? "Claiming..." : "Claim 1,000 Row Community Boost"}
        </Button>

        {status && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-bold text-emerald-400">
            <CheckCircle2 className="size-4 shrink-0" />
            <span>{status}</span>
          </div>
        )}
      </div>
    </div>
  );
}
