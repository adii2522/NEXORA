import { NextRequest, NextResponse } from "next/server";
import { addFeedbackAndVote, getBlueprintById, listFeedback } from "@/data/blueprints";
import { apiRateLimiter, getClientIdentifier } from "@/lib/rate-limit";
import { parseSafeJsonBody } from "@/lib/request-guard";
import { formatZodErrors, pulseFeedbackSchema } from "@/lib/validation";
import type { PulseFeedbackEntry } from "@/types/experience";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const experienceId = searchParams.get("experienceId") ?? undefined;
  const entries = listFeedback(experienceId);
  return NextResponse.json({ feedback: entries, total: entries.length }, { status: 200 });
}

export async function POST(request: NextRequest) {
  const clientKey = `feedback:${getClientIdentifier(request.headers)}`;
  const rateCheck = apiRateLimiter.check(clientKey);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        error: "Too many feedback submissions. Please wait briefly before trying again.",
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

  const parsed = pulseFeedbackSchema.safeParse(parsedBody.data);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please fix the highlighted feedback fields.",
        fields: formatZodErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  const targetExperience = getBlueprintById(parsed.data.experienceId);
  if (!targetExperience) {
    return NextResponse.json(
      { error: "Target experience blueprint was not found." },
      { status: 404 }
    );
  }
  const entry: PulseFeedbackEntry = {
    id: `fb-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    experienceId: parsed.data.experienceId,
    authorName: parsed.data.authorName,
    rating: parsed.data.rating,
    selectedOption: parsed.data.selectedOption,
    comment: parsed.data.comment,
    createdAt: new Date().toISOString(),
  };

  const result = addFeedbackAndVote(entry);

  return NextResponse.json(
    {
      message: targetExperience
        ? `Feedback recorded for "${targetExperience.title}".`
        : "Feedback recorded successfully.",
      feedback: result.feedback,
      updatedVotes: result.updatedVotes,
    },
    {
      status: 201,
      headers: {
        "X-RateLimit-Remaining": String(rateCheck.remaining),
      },
    }
  );
}
