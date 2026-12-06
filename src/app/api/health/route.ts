import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "nexora-experience-engine",
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
