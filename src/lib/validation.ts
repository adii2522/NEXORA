import { z } from "zod";
import { containsUnsafeMarkup, sanitizePlainText, sanitizeTag } from "./sanitize";

export const EXPERIENCE_CATEGORIES = [
  "Spatial Web",
  "Adaptive Learning",
  "Zero-Friction Commerce",
  "Civic & Accessibility",
] as const;

export const BLOCK_KINDS = ["narrative", "telemetry", "pulse", "cta"] as const;

const safeText = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .min(min, `${label} must be at least ${min} characters.`)
    .max(max, `${label} must be ${max} characters or fewer.`)
    .refine((val) => !containsUnsafeMarkup(val), {
      message: `${label} contains disallowed HTML or script content.`,
    })
    .transform((val) => sanitizePlainText(val, max));

export const experienceBlockSchema = z
  .object({
    id: z
      .string()
      .trim()
      .min(2, "Block ID is required.")
      .max(64, "Block ID is too long.")
      .regex(
        /^[a-zA-Z0-9_-]+$/,
        "Block ID may only contain letters, numbers, hyphens, and underscores."
      ),
    kind: z.enum(BLOCK_KINDS),
    heading: safeText("Block heading", 2, 80),
    body: safeText("Block description", 6, 320),
    metricLabel: safeText("Metric label", 2, 40).optional(),
    metricValue: safeText("Metric value", 1, 24).optional(),
    actionLabel: safeText("Action label", 2, 40).optional(),
    pollQuestion: safeText("Poll question", 5, 120).optional(),
    pollOptions: z
      .array(safeText("Poll option", 1, 48))
      .min(2, "Provide at least 2 poll options.")
      .max(4, "Provide at most 4 poll options.")
      .optional(),
  })
  .superRefine((block, ctx) => {
    if (block.kind === "telemetry" && (!block.metricLabel || !block.metricValue)) {
      ctx.addIssue({
        code: "custom",
        path: ["metricLabel"],
        message: "Telemetry blocks require both a metric label and metric value.",
      });
    }
    if (block.kind === "cta" && !block.actionLabel) {
      ctx.addIssue({
        code: "custom",
        path: ["actionLabel"],
        message: "Action CTA blocks require a button action label.",
      });
    }
    if (block.kind === "pulse" && (!block.pollQuestion || !block.pollOptions?.length)) {
      ctx.addIssue({
        code: "custom",
        path: ["pollQuestion"],
        message: "Audience pulse blocks require a poll question and at least 2 options.",
      });
    }
  });

export const createExperienceSchema = z.object({
  title: safeText("Experience title", 3, 80),
  summary: safeText("Experience summary", 10, 260),
  category: z.enum(EXPERIENCE_CATEGORIES),
  author: safeText("Creator name", 2, 50),
  targetAudience: safeText("Target audience", 3, 80),
  tags: z
    .array(
      z
        .string()
        .trim()
        .min(2, "Each tag must be at least 2 characters.")
        .max(24, "Each tag must be 24 characters or fewer.")
        .transform(sanitizeTag)
    )
    .min(1, "Include at least 1 tag.")
    .max(5, "Include at most 5 tags."),
  blocks: z
    .array(experienceBlockSchema)
    .min(1, "Add at least 1 experience block.")
    .max(8, "Blueprints support up to 8 blocks for optimal performance."),
});

export const pulseFeedbackSchema = z.object({
  experienceId: z
    .string()
    .trim()
    .min(2, "Select an experience blueprint.")
    .max(64, "Invalid experience ID.")
    .regex(/^[a-zA-Z0-9_-]+$/, "Invalid experience identifier."),
  authorName: safeText("Your name", 2, 50),
  rating: z
    .number()
    .int("Rating must be a whole number.")
    .min(1, "Rating must be between 1 and 5.")
    .max(5, "Rating must be between 1 and 5."),
  selectedOption: safeText("Selected pulse option", 1, 48).optional(),
  comment: safeText("Feedback comment", 5, 280),
  // Honeypot anti-spam field: must remain empty for legitimate submissions
  website: z.string().max(0, "Spam detection triggered.").optional().default(""),
});

export const experienceQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .max(80, "Search query is too long.")
    .optional()
    .transform((val) => (val ? sanitizePlainText(val, 80) : "")),
  category: z
    .enum(["All", ...EXPERIENCE_CATEGORIES])
    .optional()
    .default("All"),
});

export function formatZodErrors(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "_form";
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}
