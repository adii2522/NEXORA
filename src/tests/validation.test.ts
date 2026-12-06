import { describe, expect, it } from "vitest";
import {
  createExperienceSchema,
  experienceQuerySchema,
  formatZodErrors,
  pulseFeedbackSchema,
} from "@/lib/validation";

describe("Zod validation schemas", () => {
  it("accepts a valid experience blueprint payload", () => {
    const result = createExperienceSchema.safeParse({
      title: "Adaptive Campus Wayfinder",
      summary: "High-contrast indoor-outdoor wayfinding built for 360px mobile screens.",
      category: "Civic & Accessibility",
      author: "Aditya Kulkarni",
      targetAudience: "University Visitors",
      tags: ["Wayfinding", "WCAG AAA"],
      blocks: [
        {
          id: "blk-1",
          kind: "narrative",
          heading: "Instant Sunlight Readability",
          body: "Automatically elevates contrast tokens when outdoor glare mode is enabled.",
        },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("rejects experience payloads containing XSS scripts or invalid block fields", () => {
    const result = createExperienceSchema.safeParse({
      title: "<script>alert(1)</script>",
      summary: "Short",
      category: "Spatial Web",
      author: "A",
      targetAudience: "Devs",
      tags: [],
      blocks: [
        {
          id: "blk-1",
          kind: "telemetry",
          heading: "Missing metric",
          body: "Telemetry without label/value must fail validation.",
        },
      ],
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const formatted = formatZodErrors(result.error);
      expect(formatted.title).toBeDefined();
      expect(formatted.summary).toBeDefined();
      expect(formatted.tags).toBeDefined();
    }
  });

  it("rejects pulse feedback when honeypot field is populated", () => {
    const result = pulseFeedbackSchema.safeParse({
      experienceId: "exp-spatial-launch",
      authorName: "Bot User",
      rating: 5,
      comment: "Automated spam comment here.",
      website: "https://spam.example.com",
    });
    expect(result.success).toBe(false);
  });

  it("sanitizes search query parameters safely", () => {
    const result = experienceQuerySchema.safeParse({
      q: "  <b>Spatial</b>  ",
      category: "Spatial Web",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.q).toBe("Spatial");
      expect(result.data.category).toBe("Spatial Web");
    }
  });
});
