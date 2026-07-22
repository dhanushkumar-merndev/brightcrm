"use client";

import { useReducedMotion } from "framer-motion";
import { ReactLenis } from "lenis/react";

const easing = (time: number) => Math.min(1, 1.001 - Math.pow(2, -10 * time));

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
        stopInertiaOnNavigate: true,
      }}
    />
  );
}
