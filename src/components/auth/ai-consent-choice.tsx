"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AiConsentChoice() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();

  async function choose(enabled: boolean) {
    setSaving(true);
    setError(undefined);
    try {
      const response = await fetch("/api/me/ai-consent", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ enabled }),
      });
      if (!response.ok) throw new Error("CONSENT_SAVE_FAILED");
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Your choice could not be saved. Please try again.");
      setSaving(false);
    }
  }

  return (
    <section className="mt-8 rounded-2xl border bg-secondary/55 p-5" aria-labelledby="ai-consent-title">
      <div className="flex gap-3">
        <Sparkles aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
        <div>
          <h2 id="ai-consent-title" className="font-bold">Use private AI column suggestions?</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            For mapping only, Bright CRM may inspect the first five rows locally and send normalized column names, inferred types, and up to three masked patterns per column to our AI provider. Original values, files, file names, and complete rows are never sent.
          </p>
        </div>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <Button onClick={() => choose(true)} disabled={saving} size="lg">
          {saving ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : <Sparkles aria-hidden className="size-4" />}
          I agree — enable AI
        </Button>
        <Button onClick={() => choose(false)} disabled={saving} size="lg" variant="outline">
          <ShieldCheck aria-hidden className="size-4" />Continue without AI
        </Button>
      </div>
      {error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}
    </section>
  );
}
