"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthCard } from "./auth-card";

import { cn } from "@/lib/utils";

export function AuthLauncher({ label = "Start Free", variant = "default", className }: { label?: string; variant?: "default" | "ghost" | "outline"; className?: string }) {
  return <Dialog.Root>
    <Dialog.Trigger asChild><Button variant={variant} className={cn("rounded-full font-bold", className)}>{label}</Button></Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/55 sm:backdrop-blur-sm" />
      <Dialog.Content
        className="safe-bottom fixed inset-x-0 bottom-0 z-50 max-h-[92vh] overflow-auto rounded-t-3xl border bg-card shadow-2xl sm:left-1/2 sm:top-1/2 sm:bottom-auto sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl"
        data-lenis-prevent
      >
        <div aria-hidden className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-border sm:hidden" />
        <Dialog.Title className="sr-only">Sign in to Bright CRM</Dialog.Title>
        <Dialog.Description className="sr-only">Continue securely with your Google account.</Dialog.Description>
        <Dialog.Close asChild><Button aria-label="Close sign in" variant="ghost" size="icon" className="absolute right-3 top-3"><X aria-hidden className="size-5" /></Button></Dialog.Close>
        <AuthCard />
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
