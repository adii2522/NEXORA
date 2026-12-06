import React from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "brand" | "success" | "warning" | "danger";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-subtle)]",
  brand: "bg-[var(--brand-soft)] text-[var(--brand-soft-fg)] border-[var(--brand-border)]",
  success: "bg-[var(--success-soft)] text-[var(--success-fg)] border-[var(--success-border)]",
  warning: "bg-[var(--warning-soft)] text-[var(--warning-fg)] border-[var(--warning-border)]",
  danger: "bg-[var(--danger-soft)] text-[var(--danger-fg-text)] border-[var(--danger-border)]",
};

export function Badge({ tone = "neutral", className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide",
        TONE_CLASSES[tone],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
