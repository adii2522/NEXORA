"use client";

import React, { useEffect, useRef, useState } from "react";
import { Loader2, Send, Star } from "lucide-react";
import type { ExperienceBlueprint, PulseFeedbackEntry } from "@/types/experience";
import { formatZodErrors, pulseFeedbackSchema } from "@/lib/validation";
import { useAsyncState } from "@/hooks/useAsyncState";
import { useAdaptiveExperience } from "@/hooks/useAdaptiveExperience";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { ErrorState, SuccessNotice } from "@/components/ui/StateNotice";
import { cn } from "@/lib/cn";

interface PulseFeedbackFormProps {
  blueprint: ExperienceBlueprint;
  onVotesUpdated: (experienceId: string, updatedVotes: Record<string, number>) => void;
}

export function PulseFeedbackForm({ blueprint, onVotesUpdated }: PulseFeedbackFormProps) {
  const { announce } = useAdaptiveExperience();
  const formRef = useRef<HTMLFormElement | null>(null);

  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState<number>(5);
  const [selectedOption, setSelectedOption] = useState<string>("");
  const [comment, setComment] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [entries, setEntries] = useState<PulseFeedbackEntry[]>([]);

  const submitState = useAsyncState<string>(null);

  const pulseOptions = blueprint.blocks.find((b) => b.kind === "pulse")?.pollOptions ?? [];

  useEffect(() => {
    let active = true;
    const loadFeedback = async () => {
      try {
        const res = await fetch(`/api/feedback?experienceId=${encodeURIComponent(blueprint.id)}`);
        if (!res.ok) return;
        const data = (await res.json()) as { feedback: PulseFeedbackEntry[] };
        if (active) setEntries(data.feedback);
      } catch {
        // Keep current feed silently if offline
      }
    };
    void loadFeedback();
    return () => {
      active = false;
    };
  }, [blueprint.id]);

  const validateSingleField = (field: "authorName" | "comment", value: string) => {
    const partial = pulseFeedbackSchema.safeParse({
      experienceId: blueprint.id,
      authorName: field === "authorName" ? value : authorName || "Placeholder",
      rating,
      selectedOption: selectedOption || undefined,
      comment: field === "comment" ? value : comment || "Valid comment text",
      website,
    });
    if (partial.success) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
      return;
    }
    const errors = formatZodErrors(partial.error);
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (errors[field]) next[field] = errors[field];
      else delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitState.reset();

    const payload = {
      experienceId: blueprint.id,
      authorName,
      rating,
      selectedOption: selectedOption || undefined,
      comment,
      website,
    };

    const parsed = pulseFeedbackSchema.safeParse(payload);
    if (!parsed.success) {
      const errors = formatZodErrors(parsed.error);
      setFieldErrors(errors);
      announce("Please fix the validation errors in the feedback form.");
      const firstKey = Object.keys(errors)[0];
      const firstInvalid = firstKey
        ? formRef.current?.querySelector<HTMLElement>(`[name="${firstKey}"]`)
        : null;
      firstInvalid?.focus();
      return;
    }

    setFieldErrors({});
    submitState.setLoading();

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = (await response.json()) as {
        message?: string;
        error?: string;
        fields?: Record<string, string>;
        feedback?: PulseFeedbackEntry;
        updatedVotes?: Record<string, number> | null;
      };

      if (!response.ok) {
        if (data.fields) setFieldErrors(data.fields);
        throw new Error(data.error ?? "Unable to submit feedback.");
      }

      if (data.feedback) {
        setEntries((prev) => [data.feedback as PulseFeedbackEntry, ...prev]);
      }
      if (data.updatedVotes) {
        onVotesUpdated(blueprint.id, data.updatedVotes);
      }

      setAuthorName("");
      setComment("");
      setSelectedOption("");
      submitState.setSuccess(data.message ?? "Feedback submitted.");
      announce("Audience pulse feedback submitted successfully.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Network error submitting feedback.";
      submitState.setError(msg);
    }
  };

  return (
    <section id="pulse" aria-labelledby="pulse-heading" className="scroll-mt-20">
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-5 sm:p-6 lg:col-span-7">
          <h2 id="pulse-heading" className="text-xl font-extrabold text-[var(--text-primary)]">
            Audience Pulse &amp; Validated Feedback
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Submit structured feedback for{" "}
            <strong className="text-[var(--text-primary)]">{blueprint.title}</strong>. Validated
            after interaction on the client and re-verified with Zod on the server.
          </p>

          <form
            ref={formRef}
            onSubmit={handleSubmit}
            noValidate
            className="mt-5 flex flex-col gap-4"
          >
            {/* Anti-spam honeypot field hidden from screen readers and keyboard focus */}
            <div className="visually-hidden" aria-hidden="true">
              <label htmlFor="pulse-website">Leave empty</label>
              <input
                id="pulse-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <Input
              label="Your Name"
              name="authorName"
              required
              autoComplete="name"
              placeholder="e.g. Priya Sharma"
              value={authorName}
              error={fieldErrors.authorName}
              onChange={(e) => {
                setAuthorName(e.target.value);
                if (fieldErrors.authorName) validateSingleField("authorName", e.target.value);
              }}
              onBlur={(e) => validateSingleField("authorName", e.target.value)}
            />

            <fieldset className="flex flex-col gap-2">
              <legend className="text-sm font-semibold text-[var(--text-primary)]">
                Experience Rating
              </legend>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5].map((value) => {
                  const checked = rating === value;
                  return (
                    <label
                      key={value}
                      className={cn(
                        "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-[var(--focus-ring)] has-[:focus-visible]:outline-offset-2",
                        checked
                          ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-soft-fg)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                      )}
                    >
                      <input
                        type="radio"
                        name="rating"
                        value={value}
                        checked={checked}
                        onChange={() => setRating(value)}
                        className="sr-only"
                      />
                      <Star className="h-4 w-4" aria-hidden="true" />
                      <span>{value}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {pulseOptions.length > 0 ? (
              <fieldset className="flex flex-col gap-2">
                <legend className="text-sm font-semibold text-[var(--text-primary)]">
                  Priority Adaptive Signal (Optional)
                </legend>
                <div className="flex flex-wrap gap-2">
                  {pulseOptions.map((opt) => {
                    const checked = selectedOption === opt;
                    return (
                      <label
                        key={opt}
                        className={cn(
                          "inline-flex min-h-10 cursor-pointer items-center rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-[var(--focus-ring)] has-[:focus-visible]:outline-offset-2",
                          checked
                            ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-fg)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                        )}
                      >
                        <input
                          type="radio"
                          name="selectedOption"
                          value={opt}
                          checked={checked}
                          onChange={() => setSelectedOption(opt)}
                          className="sr-only"
                        />
                        <span>{opt}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ) : null}

            <Textarea
              label="Experience Observations"
              name="comment"
              required
              hint="5 to 280 characters. HTML/script tags are rejected and sanitized."
              placeholder="Share what felt responsive, accessible, or impactful..."
              value={comment}
              error={fieldErrors.comment}
              onChange={(e) => {
                setComment(e.target.value);
                if (fieldErrors.comment) validateSingleField("comment", e.target.value);
              }}
              onBlur={(e) => validateSingleField("comment", e.target.value)}
            />

            {submitState.isError ? (
              <ErrorState
                message={submitState.error ?? "Submission failed."}
                onRetry={() => submitState.reset()}
              />
            ) : null}

            {submitState.isSuccess && submitState.data ? (
              <SuccessNotice title="Pulse recorded" message={submitState.data} />
            ) : null}

            <div>
              <Button type="submit" variant="primary" size="md" disabled={submitState.isLoading}>
                {submitState.isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Validating &amp; Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>Submit Audience Pulse</span>
                  </>
                )}
              </Button>
            </div>
          </form>
        </Card>

        <Card className="p-5 sm:p-6 lg:col-span-5">
          <h3 className="text-lg font-bold text-[var(--text-primary)]">Recent Pulse Stream</h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Sanitized audience entries for the active experience.
          </p>

          {entries.length === 0 ? (
            <p className="mt-6 rounded-xl border border-dashed border-[var(--border-subtle)] p-5 text-center text-sm text-[var(--text-secondary)]">
              No feedback entries for this blueprint yet. Be the first to contribute!
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {entries.slice(0, 5).map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[var(--text-primary)]">
                      {entry.authorName}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-primary)]">
                      <Star className="h-3.5 w-3.5" aria-hidden="true" />
                      {entry.rating}/5
                    </span>
                  </div>
                  {entry.selectedOption ? (
                    <p className="mt-1 text-xs font-semibold text-[var(--brand-soft-fg)]">
                      Voted: {entry.selectedOption}
                    </p>
                  ) : null}
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{entry.comment}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </section>
  );
}
