import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { QueryProvider } from "@/components/dashboard/query-provider";
import { createServerSupabaseClient } from "@/infrastructure/supabase/server";

function approvedGoogleAvatar(value: unknown) {
  if (typeof value !== "string") return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "lh3.googleusercontent.com" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) redirect("/login?error=configuration");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: entitlements } = await supabase.rpc("get_my_entitlements");
  return (
    <QueryProvider>
      <DashboardShell
        initialUsage={entitlements ?? undefined}
        account={{
          displayName: user.user_metadata?.full_name ?? user.user_metadata?.name ?? "Account",
          email: user.email ?? "",
          avatarUrl: approvedGoogleAvatar(user.user_metadata?.avatar_url ?? user.user_metadata?.picture),
        }}
      >
        {children}
      </DashboardShell>
    </QueryProvider>
  );
}
