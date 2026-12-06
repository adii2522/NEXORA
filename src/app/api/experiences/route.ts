import { NextRequest, NextResponse } from "next/server";
import { addBlueprint, listBlueprints } from "@/data/blueprints";
import { apiRateLimiter, getClientIdentifier } from "@/lib/rate-limit";
import { parseSafeJsonBody } from "@/lib/request-guard";
import { createExperienceSchema, experienceQuerySchema, formatZodErrors } from "@/lib/validation";
import type { ExperienceBlueprint } from "@/types/experience";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const parsedQuery = experienceQuerySchema.safeParse({
    q: searchParams.get("q") ?? undefined,
    category: searchParams.get("category") ?? undefined,
  });

  if (!parsedQuery.success) {
    return NextResponse.json(
      {
        error: "Invalid search query parameters.",
        fields: formatZodErrors(parsedQuery.error),
      },
      { status: 400 }
    );
  }

  const items = listBlueprints(parsedQuery.data.q, parsedQuery.data.category);
  return NextResponse.json(
    {
      experiences: items,
      total: items.length,
    },
    { status: 200 }
  );
}

export async function POST(request: NextRequest) {
  const clientKey = `experiences:${getClientIdentifier(request.headers)}`;
  const rateCheck = apiRateLimiter.check(clientKey);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        error: "Rate limit exceeded. Please wait before publishing another blueprint.",
        retryAfterSeconds: rateCheck.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateCheck.retryAfterSeconds),
        },
      }
    );
  }

  const parsedBody = await parseSafeJsonBody(request);
  if (!parsedBody.ok) {
    return parsedBody.response;
  }

  const parsed = createExperienceSchema.safeParse(parsedBody.data);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Blueprint validation failed. Review highlighted fields.",
        fields: formatZodErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  const pulseVotes: Record<string, number> = {};
  for (const block of parsed.data.blocks) {
    if (block.kind === "pulse" && block.pollOptions) {
      for (const option of block.pollOptions) {
        pulseVotes[option] = 1;
      }
    }
  }

  const newBlueprint: ExperienceBlueprint = {
    id: `exp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    title: parsed.data.title,
    summary: parsed.data.summary,
    category: parsed.data.category,
    author: parsed.data.author,
    targetAudience: parsed.data.targetAudience,
    estimatedLoadMs: 280 + parsed.data.blocks.length * 35,
    accessibilityLevel: "AAA",
    tags: parsed.data.tags,
    blocks: parsed.data.blocks,
    pulseVotes,
    createdAt: new Date().toISOString(),
  };

  addBlueprint(newBlueprint);

  return NextResponse.json(
    {
      message: "Blueprint validated, sanitized, and published to NEXORA.",
      experience: newBlueprint,
    },
    {
      status: 201,
      headers: {
        "X-RateLimit-Remaining": String(rateCheck.remaining),
      },
    }
  );
}
