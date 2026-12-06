import { describe, expect, it } from "vitest";
import { INITIAL_BLUEPRINTS } from "@/data/blueprints";
import { evaluateExperienceReadiness } from "@/lib/telemetry";

describe("evaluateExperienceReadiness", () => {
  it("awards WCAG AAA rating and higher accessibility score when high contrast & reduced motion are active", () => {
    const blueprint = INITIAL_BLUEPRINTS[0]!;
    const standardReport = evaluateExperienceReadiness(blueprint, {
      theme: "light",
      contrast: "standard",
      motion: "system",
      typography: "standard",
      viewport: "desktop",
    });
    const aaaReport = evaluateExperienceReadiness(blueprint, {
      theme: "dark",
      contrast: "high",
      motion: "reduced",
      typography: "readable",
      viewport: "mobile",
    });

    expect(standardReport.contrastRating).toBe("AA");
    expect(aaaReport.contrastRating).toBe("AAA");
    expect(aaaReport.accessibilityScore).toBeGreaterThan(standardReport.accessibilityScore);
    expect(aaaReport.securityScore).toBe(100);
  });
});
