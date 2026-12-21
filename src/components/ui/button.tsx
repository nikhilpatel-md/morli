"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-2xl font-bold tracking-wide transition active:translate-y-[2px] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf touch-manipulation",
  {
    variants: {
      variant: {
        primary:
          "bg-[#58cc02] text-white border-b-4 border-[#46a302] active:border-b-2 hover:brightness-105",
        peacock:
          "bg-[#1cb0f6] text-white border-b-4 border-[#1488c4] active:border-b-2 hover:brightness-105",
        saffron:
          "bg-[#ff9600] text-white border-b-4 border-[#d97d00] active:border-b-2 hover:brightness-105",
        coral:
          "bg-[#ff4b4b] text-white border-b-4 border-[#d93636] active:border-b-2 hover:brightness-105",
        paper:
          "border-2 border-[#e5e7eb] border-b-4 bg-white text-ink active:border-b-2 hover:bg-[#f9fafb]",
        ghost: "bg-transparent text-ink",
        leaf: "bg-[#58cc02] text-white border-b-4 border-[#46a302] active:border-b-2",
      },
      size: {
        lg: "min-h-13 px-6 text-base",
        md: "min-h-11 px-4 text-sm",
        icon: "h-12 w-12",
      },
    },
    defaultVariants: { variant: "primary", size: "lg" },
  }
);

export function Button({
  className,
  variant,
  size,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
