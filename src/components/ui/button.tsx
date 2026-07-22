import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const variants = cva("inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-[background,color,transform,border] disabled:pointer-events-none disabled:opacity-50", {
  variants: {
    variant: {
      default: "bg-primary text-primary-foreground shadow-sm hover:brightness-105 active:scale-[.98]",
      secondary: "bg-secondary text-secondary-foreground hover:brightness-95",
      outline: "border bg-card text-card-foreground hover:bg-muted",
      ghost: "text-foreground hover:bg-muted",
      danger: "bg-danger text-white",
    },
    size: { default: "h-11", lg: "h-12 px-6 text-base", icon: "size-11 p-0" },
  },
  defaultVariants: { variant: "default", size: "default" },
});

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof variants> { asChild?: boolean; }
export function Button({ className, variant, size, asChild, ...props }: ButtonProps) {
  const Component = asChild ? Slot : "button";
  return <Component data-slot="button" className={cn(variants({ variant, size }), className)} {...props} />;
}
