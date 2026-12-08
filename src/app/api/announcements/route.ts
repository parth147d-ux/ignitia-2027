import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { ensureDatabaseSeeded } from "@/lib/seed-data";

export async function GET() {
  await ensureDatabaseSeeded();
  const announcements = await prisma.announcement.findMany({
    orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ announcements });
}

const CreateAnnSchema = z.object({
  title: z.string().min(3),
  message: z.string().min(5),
  category: z.string().default("GENERAL"),
  isPinned: z.boolean().default(false),
});

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin required" }, { status: 403 });
  }
  const body = await req.json();
  const parsed = CreateAnnSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
  const created = await prisma.announcement.create({ data: parsed.data });
  return NextResponse.json({ announcement: created }, { status: 201 });
}
