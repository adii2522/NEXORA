import React, { useId } from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/cn";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: string;
  error?: string;
}

export function Textarea({
  label,
  hint,
  error,
  id,
  className,
  required,
  rows = 3,
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const hintId = hint ? `${textareaId}-hint` : undefined;
  const errorId = error ? `${textareaId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={textareaId} className="text-sm font-semibold text-[var(--text-primary)]">
        {label}
        {required ? (
          <span className="ml-1 text-[var(--danger-fg-text)]" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>

      {hint ? (
        <span id={hintId} className="text-xs text-[var(--text-secondary)]">
          {hint}
        </span>
      ) : null}

      <textarea
        id={textareaId}
        rows={rows}
        required={required}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={describedBy}
        className={cn(
          "min-h-24 w-full resize-y rounded-xl border bg-[var(--bg-surface)] px-3.5 py-2.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors",
          error
            ? "border-[var(--danger-border)] bg-[var(--danger-soft)]"
            : "border-[var(--border-strong)] hover:border-[var(--brand-primary)]",
          className
        )}
        {...props}
      />

      {error ? (
        <p
          id={errorId}
          className="flex items-start gap-1.5 text-xs font-medium text-[var(--danger-fg-text)]"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
