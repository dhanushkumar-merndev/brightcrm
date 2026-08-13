"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Brand } from "@/components/brand/brand";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { AuthLauncher } from "@/components/auth/auth-launcher";
import { navigation } from "@/content/marketing/navigation";
import { TopAnnouncementBanner } from "@/components/layout/top-announcement-banner";

export function MarketingHeader({ authenticated = false }: { authenticated?: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <header
      data-marketing-header
      className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur-md"
    >
      <TopAnnouncementBanner />
      <div className="container-shell flex h-16 sm:h-18 items-center justify-between gap-4">
        {/* Leftmost Logo */}
        <Link href="/" aria-label="Bright CRM home" className="flex items-center shrink-0">
          <Brand />
        </Link>

        {/* Center Primary Navigation Links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {navigation.map((item) => (
            <Button key={item.href} asChild variant="ghost" className="font-semibold text-sm">
              <Link href={item.href}>{item.label}</Link>
            </Button>
          ))}
        </nav>

        {/* Rightmost Actions */}
        <div className="hidden items-center gap-2 md:flex shrink-0">
          <ThemeToggle />
          {authenticated ? (
            <Button asChild className="rounded-full font-bold px-5">
              <Link href="/dashboard">Dashboard</Link>
            </Button>
          ) : (
            <>
              <AuthLauncher label="Log in" variant="ghost" />
              <AuthLauncher label="Start Free" />
            </>
          )}
        </div>

        {/* Mobile Navigation Controls */}
        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <Button
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? "Close menu" : "Open menu"}
            variant="ghost"
            size="icon"
          >
            {open ? <X aria-hidden /> : <Menu aria-hidden />}
          </Button>
        </div>
      </div>

      {/* Mobile Drawer Menu Overlay */}
      {open && (
        <div id="mobile-navigation" className="absolute left-0 right-0 top-full z-50 border-b border-border/80 bg-card/95 p-5 shadow-2xl backdrop-blur-xl md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navigation.map((item) => (
              <Button key={item.href} asChild variant="ghost" className="justify-start text-base font-semibold">
                <Link onClick={() => setOpen(false)} href={item.href}>
                  {item.label}
                </Link>
              </Button>
            ))}
            <div className="mt-4 pt-3 border-t border-border/60 flex flex-col gap-2">
              {authenticated ? (
                <Button asChild className="w-full rounded-full font-bold">
                  <Link href="/dashboard">Dashboard</Link>
                </Button>
              ) : (
                <AuthLauncher label="Start Free with Google" className="w-full rounded-full font-bold" />
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
