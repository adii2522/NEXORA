"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Eye, Layers, ShieldCheck, Zap } from "lucide-react";
import { useAdaptiveExperience } from "@/hooks/useAdaptiveExperience";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export function HeroSection() {
  const { preferences, setContrast, setMotion, setTypography, resetPreferences } =
    useAdaptiveExperience();

  const applyFocusPreset = () => {
    setContrast("high");
    setMotion("reduced");
    setTypography("readable");
  };

  return (
    <section className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="flex flex-col gap-5 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="brand">PS1 · Next-Gen Digital Experiences</Badge>
            <Badge tone="success">WCAG 2.1 AA / AAA Ready</Badge>
          </div>

          <h1
            id="main-content"
            tabIndex={-1}
            className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl"
          >
            Digital experiences that adapt to every human, device, and moment.
          </h1>

          <p className="max-w-2xl text-base text-[var(--text-secondary)] sm:text-lg">
            Static interfaces force users to adapt to rigid layouts.{" "}
            <strong className="text-[var(--text-primary)]">NEXORA</strong> is a live studio for
            composing multi-modal digital journeys that dynamically tune contrast, motion,
            typography, and viewport responsiveness while auditing accessibility and security in
            real time.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#studio"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-6 py-3 text-base font-semibold text-[var(--brand-primary-fg)] no-underline shadow-sm hover:opacity-95"
            >
              <span>Open Experience Studio</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <Button
              variant="secondary"
              size="lg"
              onClick={
                preferences.contrast === "high" && preferences.motion === "reduced"
                  ? resetPreferences
                  : applyFocusPreset
              }
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span>
                {preferences.contrast === "high" && preferences.motion === "reduced"
                  ? "Restore Standard Mode"
                  : "Try Sensory-Safe Focus Mode"}
              </span>
            </Button>
          </div>

          <ul className="grid grid-cols-1 gap-3 pt-2 text-sm text-[var(--text-secondary)] sm:grid-cols-3">
            <li className="flex items-center gap-2">
              <Layers className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
              <span>Live Block Composer</span>
            </li>
            <li className="flex items-center gap-2">
              <Zap className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
              <span>Real-Time Readiness Score</span>
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                aria-hidden="true"
              />
              <span>Zod + CSP Sanitized API</span>
            </li>
          </ul>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="lg:col-span-5"
        >
          <figure className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2 shadow-md">
            <Image
              src="/nexora-hero.svg"
              alt="NEXORA Adaptive Digital Experience Studio preview showing live narrative blocks, telemetry cards, and responsive controls."
              width={720}
              height={440}
              priority
              className="h-auto w-full rounded-xl"
            />
            <figcaption className="px-2 pt-2 pb-1 text-xs text-[var(--text-secondary)]">
              Live adaptive canvas: switches seamlessly across 360px, 768px, and 1280px viewports.
            </figcaption>
          </figure>
        </motion.div>
      </div>
    </section>
  );
}
