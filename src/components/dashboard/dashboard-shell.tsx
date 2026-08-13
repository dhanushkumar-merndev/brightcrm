"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { LogOut, Menu, X, Zap } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Brand } from "@/components/brand/brand";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { dashboardNavigation } from "@/content/app/dashboard";
import { createBrowserSupabaseClient } from "@/infrastructure/supabase/browser";
import { formatRowsLeft, type UsageSnapshotInput, useUsageStore } from "@/lib/usage-store";
import { cn } from "@/lib/utils";

interface DashboardAccount {
  displayName: string;
  email: string;
  avatarUrl?: string;
}

export function DashboardShell({ children, account, initialUsage }: { children: React.ReactNode; account: DashboardAccount; initialUsage?: UsageSnapshotInput }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const rowsLeftLabel = useUsageStore((store) => formatRowsLeft(store.remainingRows));
  const hydrateUsage = useUsageStore((store) => store.hydrate);
  const initial = account.displayName.trim().slice(0, 1).toUpperCase() || "A";

  useEffect(() => {
    if (initialUsage) hydrateUsage(initialUsage);
  }, [hydrateUsage, initialUsage]);

  async function signOut() {
    await createBrowserSupabaseClient()?.auth.signOut();
    queryClient.clear();
    router.replace("/");
    router.refresh();
  }

  const navigation = (
    <nav aria-label="Dashboard navigation" className="space-y-1.5">
      {dashboardNavigation.map(([label, href, Icon]) => {
        const isActive = pathname === href;
        return (
          <Link
            onClick={() => setOpen(false)}
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-semibold transition-all duration-200",
              isActive
                ? "bg-primary/15 text-primary font-extrabold border border-primary/20 shadow-xs"
                : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
            )}
          >
            <Icon aria-hidden className={cn("size-5 shrink-0 transition-colors", isActive ? "text-primary" : "text-muted-foreground")} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[270px_1fr]">
      {/* Desktop Sidebar */}
      <aside className="hidden border-r border-border/70 bg-card/40 p-4 lg:flex lg:flex-col justify-between backdrop-blur-xs">
        <div>
          <Link href="/dashboard" className="flex min-h-14 items-center px-2">
            <Brand />
          </Link>
          <div className="mt-6">{navigation}</div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/70 bg-background/80 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <Button onClick={() => setOpen(true)} aria-label="Open dashboard navigation" size="icon" variant="ghost" className="lg:hidden rounded-full">
              <Menu className="size-5" />
            </Button>
            <div className="flex items-center gap-2">
              <span className="text-base font-black tracking-tight text-foreground">
                {dashboardNavigation.find(([, href]) => pathname === href)?.[0] ?? "Bright CRM"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-bold text-primary shadow-xs transition-colors hover:bg-primary/15">
              <Zap className="size-3.5 text-primary" aria-hidden="true" />
              <span>{rowsLeftLabel}</span>
            </div>

            <ThemeToggle />

            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button aria-label={`Open account menu for ${account.displayName}`} className="overflow-hidden rounded-full border border-border/80 bg-card p-0.5 shadow-xs transition-all hover:border-primary/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  {account.avatarUrl ? (
                    <Image src={account.avatarUrl} alt="" width={36} height={36} className="size-9 rounded-full object-cover" sizes="36px" />
                  ) : (
                    <span aria-hidden className="grid size-9 place-items-center rounded-full bg-primary/15 font-extrabold text-primary text-sm">{initial}</span>
                  )}
                </button>
              </DropdownMenu.Trigger>

              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  data-lenis-prevent
                  align="end"
                  sideOffset={8}
                  className="z-50 w-72 rounded-2xl border border-border/80 bg-card p-2 text-card-foreground shadow-2xl animate-in fade-in-50 zoom-in-95"
                >
                  <DropdownMenu.Label className="flex items-center gap-3 p-3">
                    <div className="size-10 shrink-0 overflow-hidden rounded-full border border-border/60 bg-secondary">
                      {account.avatarUrl ? (
                        <Image src={account.avatarUrl} alt="" width={40} height={40} className="size-10 object-cover" sizes="40px" />
                      ) : (
                        <span aria-hidden className="grid size-10 place-items-center font-bold text-secondary-foreground">{initial}</span>
                      )}
                    </div>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-extrabold">{account.displayName}</span>
                      <span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">{account.email}</span>
                    </span>
                  </DropdownMenu.Label>

                  <DropdownMenu.Separator className="my-1 h-px bg-border/60" />

                  <DropdownMenu.Item asChild data-variant="destructive">
                    <button
                      type="button"
                      onClick={signOut}
                      className="flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-sm font-bold text-danger outline-none transition-colors hover:bg-danger/10 focus:bg-danger/10 focus:text-danger data-[highlighted]:bg-danger/10"
                    >
                      <LogOut aria-hidden className="size-4 text-danger" />
                      <span>Sign out</span>
                    </button>
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6">{children}</main>
      </div>

      {/* Mobile Drawer Menu Overlay */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs" aria-label="Close dashboard navigation" onClick={() => setOpen(false)} />
          <aside className="safe-bottom absolute inset-y-0 left-0 w-[min(86vw,320px)] overflow-auto border-r border-border/80 bg-card p-5 shadow-2xl flex flex-col justify-between" data-lenis-prevent>
            <div>
              <div className="flex items-center justify-between">
                <Brand />
                <Button onClick={() => setOpen(false)} variant="ghost" size="icon" className="rounded-full" aria-label="Close navigation">
                  <X className="size-5" />
                </Button>
              </div>
              <div className="mt-7">{navigation}</div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
