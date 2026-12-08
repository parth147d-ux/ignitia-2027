import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed-data";

export async function GET() {
  await ensureDatabaseSeeded();
  const passes = await prisma.passTier.findMany({
    orderBy: { priceInr: "asc" },
  });

  return NextResponse.json({
    passes: passes.map((p) => ({
      ...p,
      perks: JSON.parse(p.perksJson) as string[],
    })),
  });
}
