"use client";
import { useState } from "react";
import Link from "next/link";
import { Brand } from "@/components/brand/brand";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "./google-icon";
import { createBrowserSupabaseClient } from "@/infrastructure/supabase/browser";

export function AuthCard() {
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);
  async function signIn() {
    setPending(true); setError(undefined);
    const supabase = createBrowserSupabaseClient();
    if (!supabase) { setError("Google sign-in is not configured in this environment yet."); setPending(false); return; }
    const { error: authError } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth/callback?next=/dashboard`, queryParams: { prompt: "select_account" } } });
    if (authError) { setError("Google sign-in could not start. Please try again."); setPending(false); }
  }
  return <div className="mx-auto w-full max-w-md p-7 text-center sm:p-9">
    <Brand compact className="justify-center" />
    <h1 className="mt-6 text-balance text-2xl font-extrabold">Clean your next spreadsheet privately</h1>
    <p className="mt-3 text-sm leading-6 text-muted-foreground">Use your Google account to save templates and keep track of export allowances. Google controls the account chooser.</p>
    <Button onClick={signIn} disabled={pending} variant="outline" size="lg" className="mt-7 w-full rounded-full bg-card font-bold border-border/80 shadow-sm"><GoogleIcon />{pending ? "Opening Google…" : "Continue with Google"}</Button>
    {error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}
    <p className="mt-6 text-xs leading-5 text-muted-foreground">By continuing, you agree to our <Link className="underline" href="/terms">Terms</Link> and acknowledge our <Link className="underline" href="/privacy">Privacy Policy</Link>.</p>
  </div>;
}
