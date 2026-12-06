"use client";

import { Monitor, RotateCcw, Smartphone, Tablet } from "lucide-react";
import { useAdaptiveExperience } from "@/hooks/useAdaptiveExperience";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import type { AdaptiveTheme, ViewportMode } from "@/types/experience";

const THEME_OPTIONS: Array<{ value: AdaptiveTheme; label: string }> = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

const VIEWPORT_OPTIONS: Array<{
  value: ViewportMode;
  label: string;
  px: string;
  Icon: typeof Monitor;
}> = [
  { value: "mobile", label: "Mobile", px: "360px", Icon: Smartphone },
  { value: "tablet", label: "Tablet", px: "768px", Icon: Tablet },
  { value: "desktop", label: "Desktop", px: "1280px", Icon: Monitor },
];

export function AdaptiveToolbar() {
  const {
    preferences,
    resolvedTheme,
    setTheme,
    setContrast,
    setMotion,
    setTypography,
    setViewport,
    resetPreferences,
  } = useAdaptiveExperience();

  return (
    <section
      aria-labelledby="adaptive-engine-heading"
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
        <div>
          <h2
            id="adaptive-engine-heading"
            className="text-base font-bold text-[var(--text-primary)] sm:text-lg"
          >
            Adaptive Experience Engine
          </h2>
          <p className="text-xs text-[var(--text-secondary)] sm:text-sm">
            Tune sensory, visual, and device parameters in real time across the entire studio.
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={resetPreferences}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset defaults</span>
        </Button>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <fieldset className="flex min-w-0 flex-col gap-2">
          <legend className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Color Scheme ({resolvedTheme})
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {THEME_OPTIONS.map((opt) => {
              const active = preferences.theme === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTheme(opt.value)}
                  className={cn(
                    "min-h-10 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                    active
                      ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-fg)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="flex min-w-0 flex-col gap-2">
          <legend className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Contrast Level
          </legend>
          <div className="flex gap-1.5">
            <button
              type="button"
              aria-pressed={preferences.contrast === "standard"}
              onClick={() => setContrast("standard")}
              className={cn(
                "min-h-10 flex-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                preferences.contrast === "standard"
                  ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-fg)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
              )}
            >
              AA Standard
            </button>
            <button
              type="button"
              aria-pressed={preferences.contrast === "high"}
              onClick={() => setContrast("high")}
              className={cn(
                "min-h-10 flex-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                preferences.contrast === "high"
                  ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-fg)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
              )}
            >
              AAA High
            </button>
          </div>
        </fieldset>

        <fieldset className="flex min-w-0 flex-col gap-2">
          <legend className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Motion Comfort
          </legend>
          <div className="flex gap-1.5">
            <button
              type="button"
              aria-pressed={preferences.motion === "system"}
              onClick={() => setMotion("system")}
              className={cn(
                "min-h-10 flex-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                preferences.motion === "system"
                  ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-fg)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
              )}
            >
              Fluid
            </button>
            <button
              type="button"
              aria-pressed={preferences.motion === "reduced"}
              onClick={() => setMotion("reduced")}
              className={cn(
                "min-h-10 flex-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                preferences.motion === "reduced"
                  ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-fg)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
              )}
            >
              Reduced
            </button>
          </div>
        </fieldset>

        <fieldset className="flex min-w-0 flex-col gap-2">
          <legend className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Reading Spacing
          </legend>
          <div className="flex gap-1.5">
            <button
              type="button"
              aria-pressed={preferences.typography === "standard"}
              onClick={() => setTypography("standard")}
              className={cn(
                "min-h-10 flex-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                preferences.typography === "standard"
                  ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-fg)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
              )}
            >
              Compact
            </button>
            <button
              type="button"
              aria-pressed={preferences.typography === "readable"}
              onClick={() => setTypography("readable")}
              className={cn(
                "min-h-10 flex-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                preferences.typography === "readable"
                  ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-fg)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
              )}
            >
              Readable+
            </button>
          </div>
        </fieldset>

        <fieldset className="flex min-w-0 flex-col gap-2 sm:col-span-2 lg:col-span-1">
          <legend className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Canvas Viewport
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {VIEWPORT_OPTIONS.map(({ value, label, px, Icon }) => {
              const active = preferences.viewport === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setViewport(value)}
                  className={cn(
                    "inline-flex min-h-10 min-w-0 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg border px-2 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                    active
                      ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-fg)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                  )}
                  aria-label={`${label} viewport (${px})`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="hidden 2xl:inline">{px}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>
    </section>
  );
}
