import { ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-[var(--text-secondary)] sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-[var(--brand-primary)]" aria-hidden="true" />
          <p>
            <strong className="text-[var(--text-primary)]">NEXORA</strong> — Adaptive Next-Gen
            Digital Experience Studio (Take Off With GenXCode · PS1).
          </p>
        </div>
        <p className="text-xs text-[var(--text-muted)]">
          WCAG 2.1 AA/AAA · Zod-Validated · Zero External API Keys · Netlify Ready
        </p>
      </div>
    </footer>
  );
}
