import { NextRequest, NextResponse } from "next/server";

const MAX_JSON_BYTES = 32 * 1024;

export type ParsedJsonResult = { ok: true; data: unknown } | { ok: false; response: NextResponse };

/**
 * Validates Content-Type, enforces a payload size ceiling, and safely parses JSON.
 */
export async function parseSafeJsonBody(request: NextRequest): Promise<ParsedJsonResult> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Content-Type must be application/json." },
        { status: 415 }
      ),
    };
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_JSON_BYTES) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Request payload exceeds the 32 KB safety limit." },
        { status: 413 }
      ),
    };
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unable to read request body." }, { status: 400 }),
    };
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_JSON_BYTES) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Request payload exceeds the 32 KB safety limit." },
        { status: 413 }
      ),
    };
  }

  try {
    return { ok: true, data: JSON.parse(rawText) as unknown };
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: "Malformed JSON request body." }, { status: 400 }),
    };
  }
}
