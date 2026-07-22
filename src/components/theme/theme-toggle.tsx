"use client";
import { flushSync } from "react-dom";
import { useRef, useSyncExternalStore, type MouseEvent } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(() => () => undefined, () => true, () => false);
  const locked = useRef(false);
  if (!mounted) return <Button aria-label="Appearance loading" size="icon" variant="ghost" disabled><Sun aria-hidden className="size-5 opacity-0" /></Button>;
  const destination = resolvedTheme === "dark" ? "light" : "dark";

  async function toggle(event: MouseEvent<HTMLButtonElement>) {
    if (locked.current) return;
    locked.current = true;
    const bounds = event.currentTarget.getBoundingClientRect();
    const activatedWithKeyboard = event.detail === 0;
    const clickX = activatedWithKeyboard ? bounds.left + bounds.width / 2 : event.clientX;
    const clickY = activatedWithKeyboard ? bounds.top + bounds.height / 2 : event.clientY;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduce) { setTheme(destination); locked.current = false; return; }
    let themeApplied = false;
    const applyTheme = () => {
      if (themeApplied) return;
      themeApplied = true;
      flushSync(() => setTheme(destination));
    };
    try {
      const transition = document.startViewTransition.call(document, applyTheme);
      await transition.ready;
      const radius = Math.hypot(Math.max(clickX, window.innerWidth - clickX), Math.max(clickY, window.innerHeight - clickY));
      document.documentElement.animate({ clipPath: [`circle(0px at ${clickX}px ${clickY}px)`, `circle(${radius}px at ${clickX}px ${clickY}px)`] }, { duration: 520, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" });
      await transition.finished;
    } catch { applyTheme(); } finally { locked.current = false; }
  }

  return <Button onClick={toggle} aria-label={`Switch to ${destination} appearance`} size="icon" variant="ghost">
    {resolvedTheme === "dark" ? <Sun aria-hidden className="size-5 transition-transform" /> : <Moon aria-hidden className="size-5 transition-transform" />}
  </Button>;
}
