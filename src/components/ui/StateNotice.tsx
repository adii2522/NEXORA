import React from "react";
import { AlertTriangle, CheckCircle2, Inbox, Loader2, RefreshCw } from "lucide-react";
import { Button } from "./Button";

export function LoadingState({ label = "Loading digital experiences..." }: { label?: string }) {
  return (
    <div
      className="flex flex-col gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
      role="status"
      aria-label={label}
    >
      <div className="flex items-center gap-2.5 text-sm font-medium text-[var(--text-secondary)]">
        <Loader2 className="h-4 w-4 animate-spin text-[var(--brand-primary)]" aria-hidden="true" />
        <span>{label}</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="h-28 rounded-xl bg-[var(--bg-subtle)]" />
        <div className="h-28 rounded-xl bg-[var(--bg-subtle)]" />
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-10 text-center">
      <Inbox className="h-9 w-9 text-[var(--text-secondary)]" aria-hidden="true" />
      <h3 className="mt-3 text-base font-bold text-[var(--text-primary)]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[var(--text-secondary)]">{description}</p>
      {actionLabel && onAction ? (
        <Button variant="secondary" size="sm" onClick={onAction} className="mt-4">
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}

export function ErrorState({
  title = "Unable to complete action",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-2xl border border-[var(--danger-border)] bg-[var(--danger-soft)] p-5 text-[var(--danger-fg-text)]"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div>
          <h3 className="text-sm font-bold">{title}</h3>
          <p className="mt-1 text-sm">{message}</p>
        </div>
      </div>
      {onRetry ? (
        <div>
          <Button variant="secondary" size="sm" onClick={onRetry}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry</span>
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export function SuccessNotice({ title, message }: { title: string; message: string }) {
  return (
    <div
      role="status"
      className="flex items-start gap-2.5 rounded-2xl border border-[var(--success-border)] bg-[var(--success-soft)] p-4 text-[var(--success-fg)]"
    >
      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div>
        <p className="text-sm font-bold">{title}</p>
        <p className="mt-0.5 text-sm">{message}</p>
      </div>
    </div>
  );
}
