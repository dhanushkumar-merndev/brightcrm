"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { LogOut, Menu, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Brand } from "@/components/brand/brand";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { dashboardNavigation } from "@/content/app/dashboard";
import { createBrowserSupabaseClient } from "@/infrastructure/supabase/browser";
import { cn } from "@/lib/utils";

interface DashboardAccount {
  displayName: string;
  email: string;
  avatarUrl?: string;
}

export function DashboardShell({ children, account }: { children: React.ReactNode; account: DashboardAccount }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const initial = account.displayName.trim().slice(0, 1).toUpperCase() || "A";

  async function signOut() {
    await createBrowserSupabaseClient()?.auth.signOut();
    queryClient.clear();
    router.replace("/");
    router.refresh();
  }

  const navigation = (
    <nav aria-label="Dashboard navigation" className="space-y-1">
      {dashboardNavigation.map(([label, href, Icon]) => (
        <Link
          onClick={() => setOpen(false)}
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className={cn(
            "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors hover:bg-muted",
            pathname === href && "bg-secondary text-secondary-foreground",
          )}
        >
          <Icon aria-hidden className="size-5" />{label}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="hidden border-r bg-card p-4 lg:block">
        <Link href="/dashboard" className="flex min-h-14 items-center"><Brand /></Link>
        <div className="mt-7">{navigation}</div>
        <p className="absolute bottom-5 max-w-52 text-xs leading-5 text-muted-foreground">Your original file is never saved.</p>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/92 px-4 backdrop-blur lg:px-7">
          <div className="flex items-center gap-2">
            <Button onClick={() => setOpen(true)} aria-label="Open dashboard navigation" size="icon" variant="ghost" className="lg:hidden"><Menu /></Button>
            <span className="text-sm font-bold">{dashboardNavigation.find(([, href]) => pathname === href)?.[0] ?? "Bright CRM"}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-muted-foreground sm:inline">100 rows available</span>
            <ThemeToggle />
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <Button variant="ghost" size="icon" aria-label={`Open account menu for ${account.displayName}`} className="overflow-hidden rounded-full border bg-card">
                  {account.avatarUrl ? (
                    <Image src={account.avatarUrl} alt="" width={44} height={44} className="size-11 object-cover" sizes="44px" />
                  ) : (
                    <span aria-hidden className="grid size-11 place-items-center bg-secondary font-bold text-secondary-foreground">{initial}</span>
                  )}
                </Button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={8}
                  className="z-50 w-72 rounded-2xl border bg-card p-2 text-card-foreground shadow-2xl"
                >
                  <DropdownMenu.Label className="flex items-center gap-3 p-3">
                    <div className="size-11 shrink-0 overflow-hidden rounded-full border bg-secondary">
                      {account.avatarUrl ? (
                        <Image src={account.avatarUrl} alt="" width={44} height={44} className="size-11 object-cover" sizes="44px" />
                      ) : (
                        <span aria-hidden className="grid size-11 place-items-center font-bold text-secondary-foreground">{initial}</span>
                      )}
                    </div>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold">{account.displayName}</span>
                      <span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">{account.email}</span>
                    </span>
                  </DropdownMenu.Label>
                  <DropdownMenu.Separator className="my-1 h-px bg-border" />
                  <DropdownMenu.Item asChild>
                    <button onClick={signOut} className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-sm font-semibold outline-none hover:bg-muted focus:bg-muted">
                      <LogOut aria-hidden className="size-4" />Sign out
                    </button>
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-slate-950/50" aria-label="Close dashboard navigation" onClick={() => setOpen(false)} />
          <aside className="safe-bottom absolute inset-y-0 left-0 w-[min(86vw,320px)] overflow-auto border-r bg-card p-4" data-lenis-prevent>
            <div className="flex items-center justify-between"><Brand /><Button onClick={() => setOpen(false)} variant="ghost" size="icon" aria-label="Close navigation"><X /></Button></div>
            <div className="mt-7">{navigation}</div>
          </aside>
        </div>
      )}
    </div>
  );
}
