import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Button primitives — streaming-service shape: rectangular 10px radius,
 * bold compact label, a paper-white primary and a frosted-glass secondary.
 * (The previous fully-rounded gold pill is what dated the old design.)
 *
 * Every variant is a real, working control — there are no decorative buttons
 * in this codebase. `LinkButton` renders an anchor styled identically so a
 * navigation action is never faked with a click handler.
 */

type Variant = "primary" | "secondary" | "ghost" | "danger" | "quiet";
type Size = "sm" | "md" | "lg";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-[10px] text-[13px] font-bold tracking-[-0.01em] whitespace-nowrap " +
  "transition duration-150 ease-out " +
  "disabled:pointer-events-none disabled:opacity-50 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent " +
  "active:scale-[0.97]";

const VARIANTS: Record<Variant, string> = {
  /* Paper-white fill, near-black label — the “Play” button colourway. */
  primary:
    "bg-ink text-ink-inverse shadow-[0_8px_24px_rgba(0,0,0,0.35)] " +
    "hover:bg-white hover:-translate-y-px " +
    "active:bg-ink-muted active:translate-y-0",
  /* Frosted glass — sits over artwork without competing with the primary. */
  secondary:
    "bg-white/10 text-ink border border-white/15 backdrop-blur-md " +
    "hover:bg-white/20 hover:border-white/25 hover:-translate-y-px " +
    "active:bg-white/25 active:translate-y-0",
  ghost:
    "text-ink-muted " + "hover:bg-white/10 hover:text-ink " + "active:bg-white/15 active:text-ink",
  danger:
    "bg-danger text-ink-inverse shadow-sm " +
    "hover:brightness-110 hover:-translate-y-px hover:shadow-lg " +
    "active:brightness-90 active:-translate-y-0 active:shadow-none " +
    "active:ring-2 active:ring-danger/70 active:ring-offset-2 active:ring-offset-canvas",
  quiet:
    "text-ink-muted underline underline-offset-4 " +
    "hover:text-ink hover:decoration-accent " +
    "active:text-ink active:decoration-2 active:decoration-accent active:scale-[0.98]",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-4",
  md: "h-11 px-5",
  lg: "h-12 px-6 text-sm",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(BASE, VARIANTS[variant], SIZES[size], className);
}

export type ButtonProps = ComponentProps<"button"> & {
  variant?: Variant;
  size?: Size;
};

export function Button({ variant = "primary", size = "md", className, ...props }: ButtonProps) {
  return <button {...props} className={buttonClasses(variant, size, className)} />;
}

export type LinkButtonProps = ComponentProps<typeof Link> & {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
};

export function LinkButton({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: LinkButtonProps) {
  return (
    <Link {...props} className={buttonClasses(variant, size, className)}>
      {children}
    </Link>
  );
}
