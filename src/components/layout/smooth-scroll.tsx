"use client";

import { useReducedMotion } from "framer-motion";
import { ReactLenis } from "lenis/react";

const easing = (time: number) => Math.min(1, 1.001 - Math.pow(2, -10 * time));
const nativeScrollSelector = [
  "[data-lenis-prevent]",
  "[data-radix-popper-content-wrapper]",
  "[role='dialog']",
  "[role='listbox']",
  "[role='menu']",
  "select",
  "textarea",
].join(",");

export function SmoothScroll() {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) return null;

  return (
    <ReactLenis
      root
      options={{
        anchors: true,
        autoRaf: true,
        duration: 1,
        easing,
        allowNestedScroll: true,
        prevent: (node) => Boolean(node.closest(nativeScrollSelector)),
        stopInertiaOnNavigate: true,
      }}
    />
  );
}
