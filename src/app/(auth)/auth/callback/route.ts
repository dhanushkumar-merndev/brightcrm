import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/infrastructure/supabase/server";

const ALLOWED_DESTINATIONS = new Set(["/dashboard", "/dashboard/process", "/onboarding"]);
export function safeNext(value: string | null) { return value && ALLOWED_DESTINATIONS.has(value) ? value : "/dashboard"; }

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = safeNext(url.searchParams.get("next"));
  const supabase = await createServerSupabaseClient();
  if (!code || !supabase) return NextResponse.redirect(new URL("/login?error=oauth_callback", url.origin));
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return NextResponse.redirect(new URL("/login?error=oauth_callback", url.origin));
  const { data: initialized, error: initializeError } = await supabase.rpc("initialize_bright_crm_user");
  if (initializeError) return NextResponse.redirect(new URL("/login?error=account_setup", url.origin));
  const destination = initialized?.is_new ? "/onboarding" : next;
  return NextResponse.redirect(new URL(destination, url.origin));
}
