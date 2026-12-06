import { beforeEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { GET as getExperiences, POST as postExperience } from "@/app/api/experiences/route";
import { GET as getFeedback, POST as postFeedback } from "@/app/api/feedback/route";
import { GET as getHealth } from "@/app/api/health/route";
import { resetDemoStores } from "@/data/blueprints";
import { apiRateLimiter } from "@/lib/rate-limit";

describe("API Route Handlers", () => {
  beforeEach(() => {
    resetDemoStores();
    apiRateLimiter.reset();
  });

  it("GET /api/health returns 200 ok", async () => {
    const res = await getHealth();
    expect(res.status).toBe(200);
    const body = (await res.json()) as { status: string };
    expect(body.status).toBe("ok");
  });

  it("GET /api/experiences filters by category and search query", async () => {
    const req = new NextRequest(
      "http://localhost:3000/api/experiences?q=Transit&category=Civic+%26+Accessibility"
    );
    const res = await getExperiences(req);
    expect(res.status).toBe(200);
    const data = (await res.json()) as { experiences: Array<{ id: string }> };
    expect(data.experiences).toHaveLength(1);
    expect(data.experiences[0]?.id).toBe("exp-civic-transit");
  });

  it("POST /api/experiences enforces Content-Type, payload size, and Zod validation", async () => {
    const wrongTypeReq = new NextRequest("http://localhost:3000/api/experiences", {
      method: "POST",
      headers: { "content-type": "text/plain" },
      body: "hello",
    });
    expect((await postExperience(wrongTypeReq)).status).toBe(415);

    const oversizedReq = new NextRequest("http://localhost:3000/api/experiences", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "A".repeat(40_000) }),
    });
    expect((await postExperience(oversizedReq)).status).toBe(413);

    const badReq = new NextRequest("http://localhost:3000/api/experiences", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "<script>alert(1)</script>" }),
    });
    expect((await postExperience(badReq)).status).toBe(400);

    const goodReq = new NextRequest("http://localhost:3000/api/experiences", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: "Interactive Museum Guide",
        summary:
          "Multisensory museum exhibit companion with readable spacing and instant contrast modes.",
        category: "Spatial Web",
        author: "Kiran Rao",
        targetAudience: "Museum Visitors",
        tags: ["Culture", "Accessible"],
        blocks: [
          {
            id: "blk-m1",
            kind: "narrative",
            heading: "Audio-Visual Sync",
            body: "Provides synchronized captions and calm motion cues across gallery stops.",
          },
        ],
      }),
    });
    const goodRes = await postExperience(goodReq);
    expect(goodRes.status).toBe(201);
    const created = (await goodRes.json()) as { experience: { title: string } };
    expect(created.experience.title).toBe("Interactive Museum Guide");
  });

  it("POST /api/feedback validates referential IDs, updates pulse votes, and returns 404 when missing", async () => {
    const missingReq = new NextRequest("http://localhost:3000/api/feedback", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        experienceId: "exp-does-not-exist",
        authorName: "Riya Sen",
        rating: 5,
        comment: "Valid length comment targeting a missing blueprint.",
        website: "",
      }),
    });
    expect((await postFeedback(missingReq)).status).toBe(404);

    const req = new NextRequest("http://localhost:3000/api/feedback", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        experienceId: "exp-spatial-launch",
        authorName: "Riya Sen",
        rating: 5,
        selectedOption: "Adaptive Contrast",
        comment: "Smooth keyboard flow and clear focus rings across every section.",
        website: "",
      }),
    });
    const res = await postFeedback(req);
    expect(res.status).toBe(201);
    const payload = (await res.json()) as {
      updatedVotes: Record<string, number>;
    };
    expect(payload.updatedVotes["Adaptive Contrast"]).toBe(43);

    const getRes = await getFeedback(
      new NextRequest("http://localhost:3000/api/feedback?experienceId=exp-spatial-launch")
    );
    expect(getRes.status).toBe(200);
    const getBody = (await getRes.json()) as { total: number };
    expect(getBody.total).toBeGreaterThanOrEqual(2);
  });

  it("enforces rate limiting with 429 and Retry-After header", async () => {
    for (let i = 0; i < 30; i += 1) {
      apiRateLimiter.check("feedback:local-session");
    }
    const throttledReq = new NextRequest("http://localhost:3000/api/feedback", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        experienceId: "exp-spatial-launch",
        authorName: "Riya Sen",
        rating: 5,
        comment: "Testing rate limit guard.",
        website: "",
      }),
    });
    const res = await postFeedback(throttledReq);
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBeTruthy();
  });
});
