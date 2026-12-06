"use client";

import { AlertCircle, CheckCircle2, Gauge, Shield, Sparkles } from "lucide-react";
import type { ReadinessReport } from "@/types/experience";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export function TelemetryPanel({ report }: { report: ReadinessReport }) {
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div className="flex items-center gap-2">
          <Gauge className="h-5 w-5 text-[var(--brand-primary)]" aria-hidden="true" />
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            Live Experience Readiness
          </h3>
        </div>
        <Badge tone={report.overallScore >= 90 ? "success" : "warning"}>
          Overall {report.overallScore}/100
        </Badge>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
          <p className="text-xs font-semibold text-[var(--text-secondary)]">Accessibility</p>
          <p className="mt-1 text-xl font-extrabold text-[var(--text-primary)]">
            {report.accessibilityScore}%
          </p>
          <p className="text-xs text-[var(--text-muted)]">WCAG {report.contrastRating}</p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
          <p className="text-xs font-semibold text-[var(--text-secondary)]">Efficiency</p>
          <p className="mt-1 text-xl font-extrabold text-[var(--text-primary)]">
            {report.performanceScore}%
          </p>
          <p className="text-xs text-[var(--text-muted)]">~{report.estimatedKb} KB</p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
          <p className="text-xs font-semibold text-[var(--text-secondary)]">Security</p>
          <p className="mt-1 text-xl font-extrabold text-[var(--text-primary)]">
            {report.securityScore}%
          </p>
          <p className="text-xs text-[var(--text-muted)]">Zod + CSP</p>
        </div>
      </div>

      <ul className="mt-4 flex flex-col gap-2.5">
        {report.checks.map((check) => (
          <li
            key={check.id}
            className="flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] px-3 py-2.5 text-xs sm:text-sm"
          >
            {check.passed ? (
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success-fg)]"
                aria-hidden="true"
              />
            ) : (
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--danger-fg-text)]"
                aria-hidden="true"
              />
            )}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[var(--text-primary)]">{check.label}</span>
                <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                  {check.pillar === "Security" ? (
                    <Shield className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                  )}
                  {check.pillar}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{check.detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
