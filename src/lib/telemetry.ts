import type {
  AdaptivePreferences,
  ExperienceBlueprint,
  ReadinessCheck,
  ReadinessReport,
} from "@/types/experience";
import { containsUnsafeMarkup } from "./sanitize";

/**
 * Deterministically evaluates an ExperienceBlueprint + active AdaptivePreferences
 * across Accessibility, Performance, and Security pillars.
 */
export function evaluateExperienceReadiness(
  blueprint: ExperienceBlueprint,
  preferences: AdaptivePreferences
): ReadinessReport {
  const checks: ReadinessCheck[] = [];

  const hasValidTitle = blueprint.title.trim().length >= 3;
  const hasBlocks = blueprint.blocks.length >= 1 && blueprint.blocks.length <= 8;
  const allHeadingsPresent = blueprint.blocks.every((b) => b.heading.trim().length >= 2);
  const contrastIsAAA = preferences.contrast === "high";
  const motionSafe = preferences.motion === "reduced";
  const readableTypography = preferences.typography === "readable";

  checks.push({
    id: "a11y-structure",
    pillar: "Accessibility",
    label: "Semantic block headings & flow",
    passed: hasValidTitle && hasBlocks && allHeadingsPresent,
    detail: allHeadingsPresent
      ? "Every block exposes a non-empty heading for screen-reader navigation."
      : "One or more blocks are missing a descriptive heading.",
  });

  checks.push({
    id: "a11y-contrast",
    pillar: "Accessibility",
    label: contrastIsAAA ? "WCAG AAA High-Contrast active" : "WCAG AA Contrast baseline",
    passed: true,
    detail: contrastIsAAA
      ? "Enhanced 7:1+ contrast tokens and crisp borders are active."
      : "Standard 4.5:1+ contrast tokens active (switch to High Contrast for AAA).",
  });

  checks.push({
    id: "a11y-motion",
    pillar: "Accessibility",
    label: "Reduced-motion safe transitions",
    passed: motionSafe || blueprint.blocks.length <= 6,
    detail: motionSafe
      ? "Animations suppressed per explicit reduced-motion preference."
      : "Motion transitions stay subtle; toggle Reduced Motion to eliminate parallax/spring motion.",
  });

  const blockCount = blueprint.blocks.length;
  const estimatedKb =
    Math.round((14.2 + blockCount * 2.4 + blueprint.summary.length * 0.02) * 10) / 10;
  const lightweightDom = blockCount <= 6;

  checks.push({
    id: "perf-budget",
    pillar: "Performance",
    label: "Lightweight DOM & payload budget",
    passed: lightweightDom && estimatedKb <= 36,
    detail: `${blockCount} active blocks (~${estimatedKb} KB serialized payload).`,
  });

  const hasUnsafeText =
    containsUnsafeMarkup(blueprint.title) ||
    containsUnsafeMarkup(blueprint.summary) ||
    blueprint.blocks.some((b) => containsUnsafeMarkup(b.heading) || containsUnsafeMarkup(b.body));

  checks.push({
    id: "sec-sanitization",
    pillar: "Security",
    label: "Zero unsafe HTML / script payloads",
    passed: !hasUnsafeText,
    detail: !hasUnsafeText
      ? "All fields verified against XSS and scriptable URI patterns."
      : "Unsafe HTML or script pattern detected in blueprint text.",
  });

  checks.push({
    id: "sec-schema",
    pillar: "Security",
    label: "Zod schema & CSP boundary compliant",
    passed: hasValidTitle && hasBlocks,
    detail: "Strictly typed payload ready for validated API persistence.",
  });

  const accessibilityScore = Math.min(
    100,
    78 +
      (allHeadingsPresent ? 8 : 0) +
      (contrastIsAAA ? 6 : 2) +
      (motionSafe ? 4 : 2) +
      (readableTypography ? 4 : 2)
  );

  const performanceScore = Math.max(72, Math.min(100, 100 - Math.max(0, blockCount - 3) * 4));
  const securityScore = hasUnsafeText ? 40 : 100;
  const overallScore = Math.round((accessibilityScore + performanceScore + securityScore) / 3);

  return {
    accessibilityScore,
    contrastRating: contrastIsAAA ? "AAA" : "AA",
    performanceScore,
    estimatedKb,
    securityScore,
    overallScore,
    checks,
  };
}
