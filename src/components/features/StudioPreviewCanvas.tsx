"use client";

import { useState } from "react";
import { Activity, ArrowUpRight, CheckCircle2, MessageSquare, Sparkles } from "lucide-react";
import type { ExperienceBlueprint, ViewportMode } from "@/types/experience";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { cn } from "@/lib/cn";

const VIEWPORT_CONTAINER_CLASS: Record<ViewportMode, string> = {
  mobile: "max-w-[360px]",
  tablet: "max-w-[768px]",
  desktop: "max-w-full",
};

interface StudioPreviewCanvasProps {
  blueprint: ExperienceBlueprint;
  viewport: ViewportMode;
  onVoteOption?: (option: string) => void;
}

export function StudioPreviewCanvas({
  blueprint,
  viewport,
  onVoteOption,
}: StudioPreviewCanvasProps) {
  const [votedOption, setVotedOption] = useState<string | null>(null);
  const [modalCtaLabel, setModalCtaLabel] = useState<string | null>(null);

  const totalVotes = Object.values(blueprint.pulseVotes).reduce((sum, count) => sum + count, 0);

  return (
    <div className="min-w-0 max-w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
        <span className="font-mono font-semibold">
          LIVE PREVIEW FRAME · {viewport.toUpperCase()}
        </span>
        <span>Audience: {blueprint.targetAudience}</span>
      </div>

      <div
        className={cn(
          "mx-auto w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-md transition-all sm:p-6",
          VIEWPORT_CONTAINER_CLASS[viewport]
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brand">{blueprint.category}</Badge>
              <Badge tone="neutral">WCAG {blueprint.accessibilityLevel}</Badge>
            </div>
            <h3 className="mt-2 text-xl font-extrabold text-[var(--text-primary)]">
              {blueprint.title || "Untitled Experience"}
            </h3>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {blueprint.summary || "Add a concise experience summary in the composer."}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3.5">
          {blueprint.blocks.map((block) => (
            <article
              key={block.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                  {block.kind === "telemetry" ? (
                    <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : block.kind === "pulse" ? (
                    <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {block.kind}
                </span>
              </div>

              <h4 className="mt-1.5 text-base font-bold text-[var(--text-primary)]">
                {block.heading}
              </h4>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{block.body}</p>

              {block.kind === "telemetry" && block.metricLabel && block.metricValue ? (
                <div className="mt-3 inline-flex items-baseline gap-2 rounded-xl border border-[var(--brand-border)] bg-[var(--brand-soft)] px-3.5 py-2 text-[var(--brand-soft-fg)]">
                  <span className="text-xs font-semibold">{block.metricLabel}:</span>
                  <span className="font-mono text-lg font-extrabold">{block.metricValue}</span>
                </div>
              ) : null}

              {block.kind === "pulse" && block.pollQuestion && block.pollOptions?.length ? (
                <div className="mt-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                  <p className="text-xs font-bold text-[var(--text-primary)]">
                    {block.pollQuestion}
                  </p>
                  <div className="mt-2.5 flex flex-col gap-2">
                    {block.pollOptions.map((option) => {
                      const votes = blueprint.pulseVotes[option] ?? 0;
                      const pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
                      const selected = votedOption === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            setVotedOption(option);
                            onVoteOption?.(option);
                          }}
                          className={cn(
                            "flex min-h-10 items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer",
                            selected
                              ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-soft-fg)]"
                              : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                          )}
                        >
                          <span className="inline-flex items-center gap-1.5">
                            {selected ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            ) : null}
                            <span>{option}</span>
                          </span>
                          <span className="font-mono text-xs">{pct}%</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {block.kind === "cta" && block.actionLabel ? (
                <div className="mt-3">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setModalCtaLabel(block.actionLabel ?? "Action Preview")}
                  >
                    <span>{block.actionLabel}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </div>

      <ModalDialog
        open={Boolean(modalCtaLabel)}
        onClose={() => setModalCtaLabel(null)}
        title={modalCtaLabel ?? "Experience Action"}
        description="Native <dialog> modal preview triggered from your interactive blueprint CTA."
      >
        <p className="text-sm text-[var(--text-secondary)]">
          This interactive action demonstrates NEXORA&apos;s native top-layer{" "}
          <code className="font-mono text-xs">&lt;dialog&gt;</code> handling with automatic focus
          lock, <kbd>Escape</kbd> dismissal, and focus restoration to the triggering CTA button.
        </p>
        <div className="mt-5 flex justify-end">
          <Button variant="primary" size="sm" onClick={() => setModalCtaLabel(null)}>
            Done
          </Button>
        </div>
      </ModalDialog>
    </div>
  );
}
