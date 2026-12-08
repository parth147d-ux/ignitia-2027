import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      error:
        "Self-registration is disabled. Sign in directly using your assigned University Roll No., User ID, and Password.",
    },
    { status: 403 }
  );
}
