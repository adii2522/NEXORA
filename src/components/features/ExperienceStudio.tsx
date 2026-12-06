"use client";

import React, { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowDown, ArrowUp, Loader2, Plus, Rocket, Trash2 } from "lucide-react";
import type {
  BlockKind,
  ExperienceBlock,
  ExperienceBlueprint,
  ExperienceCategory,
} from "@/types/experience";
import {
  BLOCK_KINDS,
  EXPERIENCE_CATEGORIES,
  createExperienceSchema,
  formatZodErrors,
} from "@/lib/validation";
import { evaluateExperienceReadiness } from "@/lib/telemetry";
import { useAdaptiveExperience } from "@/hooks/useAdaptiveExperience";
import { useAsyncState } from "@/hooks/useAsyncState";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { ErrorState, LoadingState, SuccessNotice } from "@/components/ui/StateNotice";
import { StudioPreviewCanvas } from "./StudioPreviewCanvas";

const DynamicTelemetryPanel = dynamic(
  () => import("./TelemetryPanel").then((mod) => mod.TelemetryPanel),
  {
    loading: () => <LoadingState label="Initializing readiness telemetry..." />,
  }
);

const CATEGORY_SELECT_OPTIONS = EXPERIENCE_CATEGORIES.map((c) => ({ value: c, label: c }));
const BLOCK_KIND_OPTIONS = BLOCK_KINDS.map((k) => ({
  value: k,
  label:
    k === "narrative"
      ? "Narrative Story Block"
      : k === "telemetry"
        ? "Telemetry Metric Card"
        : k === "pulse"
          ? "Interactive Audience Poll"
          : "Action CTA Modal Trigger",
}));

interface ExperienceStudioProps {
  blueprint: ExperienceBlueprint;
  onBlueprintChange: (next: ExperienceBlueprint) => void;
  onBlueprintPublished: (published: ExperienceBlueprint) => void;
}

export function ExperienceStudio({
  blueprint,
  onBlueprintChange,
  onBlueprintPublished,
}: ExperienceStudioProps) {
  const { preferences, announce } = useAdaptiveExperience();
  const formRef = useRef<HTMLFormElement | null>(null);

  const [tagsInput, setTagsInput] = useState(blueprint.tags.join(", "));
  const [newBlockKind, setNewBlockKind] = useState<BlockKind>("narrative");
  const [newBlockHeading, setNewBlockHeading] = useState("");
  const [newBlockBody, setNewBlockBody] = useState("");
  const [newMetricLabel, setNewMetricLabel] = useState("WCAG Score");
  const [newMetricValue, setNewMetricValue] = useState("99/100");
  const [newActionLabel, setNewActionLabel] = useState("Explore Interactive Step");
  const [newPollQuestion, setNewPollQuestion] = useState("Which adaptation helps you most?");
  const [newPollOptions, setNewPollOptions] = useState(
    "High Contrast, Reduced Motion, Larger Text"
  );

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [blockError, setBlockError] = useState<string | null>(null);
  const publishState = useAsyncState<string>(null);

  const readinessReport = useMemo(
    () => evaluateExperienceReadiness(blueprint, preferences),
    [blueprint, preferences]
  );

  const updateField = <K extends keyof ExperienceBlueprint>(
    key: K,
    value: ExperienceBlueprint[K]
  ) => {
    onBlueprintChange({ ...blueprint, [key]: value });
  };

  const handleAddBlock = () => {
    setBlockError(null);
    if (blueprint.blocks.length >= 8) {
      setBlockError("Maximum of 8 blocks reached to maintain optimal performance budget.");
      return;
    }

    const heading = newBlockHeading.trim();
    const body = newBlockBody.trim();
    if (heading.length < 2 || body.length < 6) {
      setBlockError("Provide a block heading (2+ chars) and description (6+ chars).");
      return;
    }

    const newBlock: ExperienceBlock = {
      id: `blk-${Date.now().toString(36)}`,
      kind: newBlockKind,
      heading,
      body,
      ...(newBlockKind === "telemetry"
        ? {
            metricLabel: newMetricLabel.trim() || "Signal",
            metricValue: newMetricValue.trim() || "100%",
          }
        : {}),
      ...(newBlockKind === "cta" ? { actionLabel: newActionLabel.trim() || "Continue" } : {}),
      ...(newBlockKind === "pulse"
        ? {
            pollQuestion: newPollQuestion.trim() || "Share your preference",
            pollOptions: newPollOptions
              .split(",")
              .map((o) => o.trim())
              .filter(Boolean)
              .slice(0, 4),
          }
        : {}),
    };

    if (newBlock.kind === "pulse" && (!newBlock.pollOptions || newBlock.pollOptions.length < 2)) {
      setBlockError("Pulse blocks require at least 2 comma-separated options.");
      return;
    }

    const nextVotes = { ...blueprint.pulseVotes };
    if (newBlock.kind === "pulse" && newBlock.pollOptions) {
      for (const opt of newBlock.pollOptions) {
        if (nextVotes[opt] === undefined) nextVotes[opt] = 1;
      }
    }

    onBlueprintChange({
      ...blueprint,
      blocks: [...blueprint.blocks, newBlock],
      pulseVotes: nextVotes,
    });

    setNewBlockHeading("");
    setNewBlockBody("");
    announce(`Added ${newBlock.kind} block "${newBlock.heading}".`);
  };

  const moveBlock = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= blueprint.blocks.length) return;
    const next = [...blueprint.blocks];
    const current = next[index];
    const swap = next[target];
    if (!current || !swap) return;
    next[index] = swap;
    next[target] = current;
    onBlueprintChange({ ...blueprint, blocks: next });
    announce(`Moved block "${current.heading}" ${direction === -1 ? "up" : "down"}.`);
  };

  const removeBlock = (id: string, heading: string) => {
    if (blueprint.blocks.length <= 1) {
      setBlockError("At least 1 block is required in an experience blueprint.");
      return;
    }
    onBlueprintChange({
      ...blueprint,
      blocks: blueprint.blocks.filter((b) => b.id !== id),
    });
    announce(`Removed block "${heading}".`);
  };

  const handleVoteInPreview = (option: string) => {
    onBlueprintChange({
      ...blueprint,
      pulseVotes: {
        ...blueprint.pulseVotes,
        [option]: (blueprint.pulseVotes[option] ?? 0) + 1,
      },
    });
    announce(`Recorded preview vote for ${option}.`);
  };

  const handlePublish = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    publishState.reset();

    const parsedTags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 5);

    const candidate = {
      title: blueprint.title,
      summary: blueprint.summary,
      category: blueprint.category,
      author: blueprint.author,
      targetAudience: blueprint.targetAudience,
      tags: parsedTags,
      blocks: blueprint.blocks,
    };

    const parsed = createExperienceSchema.safeParse(candidate);
    if (!parsed.success) {
      const errors = formatZodErrors(parsed.error);
      setFieldErrors(errors);
      announce("Validation failed. Review the highlighted studio fields.");
      const firstKey = Object.keys(errors)[0];
      const firstInvalid = firstKey
        ? formRef.current?.querySelector<HTMLElement>(`[name="${firstKey}"]`)
        : null;
      firstInvalid?.focus();
      return;
    }

    setFieldErrors({});
    publishState.setLoading();

    try {
      const response = await fetch("/api/experiences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const payload = (await response.json()) as {
        message?: string;
        error?: string;
        fields?: Record<string, string>;
        experience?: ExperienceBlueprint;
      };

      if (!response.ok || !payload.experience) {
        if (payload.fields) setFieldErrors(payload.fields);
        throw new Error(payload.error ?? "Failed to publish blueprint.");
      }

      onBlueprintPublished(payload.experience);
      publishState.setSuccess(
        payload.message ?? "Blueprint validated and added to the NEXORA catalog."
      );
      announce(`Published ${payload.experience.title} to NEXORA catalog.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Network error publishing blueprint.";
      publishState.setError(msg);
    }
  };

  return (
    <section id="studio" aria-labelledby="studio-heading" className="scroll-mt-20">
      <div className="mb-5">
        <h2
          id="studio-heading"
          className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]"
        >
          Interactive Experience Studio
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Compose adaptive blocks, inspect live WCAG/performance/security readiness, and publish
          validated blueprints.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <Card className="min-w-0 max-w-full overflow-hidden p-4 sm:p-6 lg:col-span-5">
          <form ref={formRef} onSubmit={handlePublish} noValidate className="flex flex-col gap-4">
            <h3 className="text-lg font-bold text-[var(--text-primary)]">Blueprint Composer</h3>

            <Input
              label="Experience Title"
              name="title"
              required
              value={blueprint.title}
              error={fieldErrors.title}
              onChange={(e) => updateField("title", e.target.value)}
            />

            <Textarea
              label="Experience Summary"
              name="summary"
              required
              value={blueprint.summary}
              error={fieldErrors.summary}
              onChange={(e) => updateField("summary", e.target.value)}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Category"
                name="category"
                required
                options={CATEGORY_SELECT_OPTIONS}
                value={blueprint.category}
                error={fieldErrors.category}
                onChange={(e) => updateField("category", e.target.value as ExperienceCategory)}
              />

              <Input
                label="Creator Name"
                name="author"
                required
                autoComplete="name"
                value={blueprint.author}
                error={fieldErrors.author}
                onChange={(e) => updateField("author", e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Target Audience"
                name="targetAudience"
                required
                value={blueprint.targetAudience}
                error={fieldErrors.targetAudience}
                onChange={(e) => updateField("targetAudience", e.target.value)}
              />

              <Input
                label="Tags (comma-separated)"
                name="tags"
                required
                value={tagsInput}
                error={fieldErrors.tags}
                onChange={(e) => setTagsInput(e.target.value)}
              />
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-4">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[var(--text-primary)]">
                  Experience Blocks ({blueprint.blocks.length}/8)
                </h4>
              </div>

              <ul className="mt-2.5 flex flex-col gap-2">
                {blueprint.blocks.map((block, index) => (
                  <li
                    key={block.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[var(--text-primary)]">
                        {index + 1}. {block.heading}
                      </p>
                      <p className="text-xs uppercase text-[var(--text-muted)]">{block.kind}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveBlock(index, -1)}
                        disabled={index === 0}
                        aria-label={`Move ${block.heading} up`}
                        className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveBlock(index, 1)}
                        disabled={index === blueprint.blocks.length - 1}
                        aria-label={`Move ${block.heading} down`}
                        className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeBlock(block.id, block.heading)}
                        aria-label={`Remove ${block.heading}`}
                        className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger-fg-text)] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-4 rounded-xl border border-dashed border-[var(--border-strong)] p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Add New Block
                </p>
                <div className="mt-2.5 flex flex-col gap-3">
                  <Select
                    label="Block Type"
                    options={BLOCK_KIND_OPTIONS}
                    value={newBlockKind}
                    onChange={(e) => setNewBlockKind(e.target.value as BlockKind)}
                  />
                  <Input
                    label="Block Heading"
                    placeholder="e.g. Zero-Latency Transition"
                    value={newBlockHeading}
                    onChange={(e) => setNewBlockHeading(e.target.value)}
                  />
                  <Textarea
                    label="Block Description"
                    rows={2}
                    placeholder="Describe what this block delivers for the user..."
                    value={newBlockBody}
                    onChange={(e) => setNewBlockBody(e.target.value)}
                  />

                  {newBlockKind === "telemetry" ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        label="Metric Label"
                        value={newMetricLabel}
                        onChange={(e) => setNewMetricLabel(e.target.value)}
                      />
                      <Input
                        label="Metric Value"
                        value={newMetricValue}
                        onChange={(e) => setNewMetricValue(e.target.value)}
                      />
                    </div>
                  ) : null}

                  {newBlockKind === "cta" ? (
                    <Input
                      label="CTA Button Text"
                      value={newActionLabel}
                      onChange={(e) => setNewActionLabel(e.target.value)}
                    />
                  ) : null}

                  {newBlockKind === "pulse" ? (
                    <div className="flex flex-col gap-3">
                      <Input
                        label="Poll Question"
                        value={newPollQuestion}
                        onChange={(e) => setNewPollQuestion(e.target.value)}
                      />
                      <Input
                        label="Poll Options (comma-separated)"
                        value={newPollOptions}
                        onChange={(e) => setNewPollOptions(e.target.value)}
                      />
                    </div>
                  ) : null}

                  {blockError ? (
                    <p role="alert" className="text-xs font-semibold text-[var(--danger-fg-text)]">
                      {blockError}
                    </p>
                  ) : null}

                  <Button type="button" variant="secondary" size="sm" onClick={handleAddBlock}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add Block to Canvas</span>
                  </Button>
                </div>
              </div>
            </div>

            {publishState.isError ? (
              <ErrorState
                message={publishState.error ?? "Unable to publish blueprint."}
                onRetry={() => publishState.reset()}
              />
            ) : null}

            {publishState.isSuccess && publishState.data ? (
              <SuccessNotice title="Published to NEXORA" message={publishState.data} />
            ) : null}

            <Button type="submit" variant="primary" size="lg" disabled={publishState.isLoading}>
              {publishState.isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Validating &amp; Publishing...</span>
                </>
              ) : (
                <>
                  <Rocket className="h-4 w-4" aria-hidden="true" />
                  <span>Publish Blueprint to Catalog</span>
                </>
              )}
            </Button>
          </form>
        </Card>

        <div className="flex min-w-0 max-w-full flex-col gap-6 lg:col-span-7">
          <StudioPreviewCanvas
            blueprint={blueprint}
            viewport={preferences.viewport}
            onVoteOption={handleVoteInPreview}
          />
          <DynamicTelemetryPanel report={readinessReport} />
        </div>
      </div>
    </section>
  );
}
