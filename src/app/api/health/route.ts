import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed-data";

export async function GET() {
  try {
    await ensureDatabaseSeeded();
    const [clubs, events] = await Promise.all([
      prisma.club.count(),
      prisma.event.count(),
    ]);
    return NextResponse.json({
      status: "ok",
      service: "ignitia-web",
      database: "connected",
      clubs,
      events,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Health check failed:", error);
    return NextResponse.json(
      { status: "error", message: "Database unavailable" },
      { status: 500 }
    );
  }
}
