import React, { useId } from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/cn";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: readonly SelectOption[];
  hint?: string;
  error?: string;
}

export function Select({
  label,
  options,
  hint,
  error,
  id,
  className,
  required,
  ...props
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const hintId = hint ? `${selectId}-hint` : undefined;
  const errorId = error ? `${selectId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={selectId} className="text-sm font-semibold text-[var(--text-primary)]">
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

      <select
        id={selectId}
        required={required}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={describedBy}
        className={cn(
          "min-h-12 w-full rounded-xl border bg-[var(--bg-surface)] px-3.5 py-2.5 text-base text-[var(--text-primary)] transition-colors",
          error
            ? "border-[var(--danger-border)] bg-[var(--danger-soft)]"
            : "border-[var(--border-strong)] hover:border-[var(--brand-primary)]",
          className
        )}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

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
