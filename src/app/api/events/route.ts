import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { ensureDatabaseSeeded } from "@/lib/seed-data";

export async function GET(req: Request) {
  await ensureDatabaseSeeded();
  const { searchParams } = new URL(req.url);
  const clubSlug = searchParams.get("club");
  const category = searchParams.get("category");
  const department = searchParams.get("department");
  const day = searchParams.get("day");
  const q = searchParams.get("q")?.trim().toLowerCase();

  const where: Record<string, unknown> = {};
  if (category && category !== "ALL") {
    where.category = category;
  }
  if (department && department !== "ALL") {
    where.OR = [{ department }, { department: "ALL" }];
  }
  if (day && day !== "ALL") {
    where.day = Number(day);
  }
  if (clubSlug && clubSlug !== "ALL") {
    where.club = { slug: clubSlug };
  }

  const events = await prisma.event.findMany({
    where,
    include: {
      club: {
        select: {
          id: true,
          slug: true,
          name: true,
          accentColor: true,
          category: true,
        },
      },
    },
    orderBy: [{ featured: "desc" }, { day: "asc" }, { startTime: "asc" }],
  });

  const filtered = q
    ? events.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.subtitle.toLowerCase().includes(q) ||
          e.club.name.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          e.department.toLowerCase().includes(q)
      )
    : events;

  return NextResponse.json({
    events: filtered.map((e) => ({
      ...e,
      rules: JSON.parse(e.rulesJson) as string[],
    })),
  });
}

const CreateEventSchema = z.object({
  title: z.string().min(3),
  subtitle: z.string().min(3),
  description: z.string().min(10),
  clubId: z.string().min(1),
  category: z.string().min(2),
  department: z.string().default("ALL"),
  day: z.number().int().min(1).max(3),
  startTime: z.string().min(2),
  endTime: z.string().min(2),
  venue: z.string().min(2),
  feeInr: z.number().int().min(0),
  prizePool: z.string().min(2),
  minTeamSize: z.number().int().min(1).default(1),
  maxTeamSize: z.number().int().min(1).default(1),
  capacity: z.number().int().min(5).default(100),
  rules: z.array(z.string()).default([]),
});

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "CLUB_LEAD")) {
    return NextResponse.json(
      { error: "Admin or Club Lead access required." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = CreateEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid event payload" },
      { status: 400 }
    );
  }

  const baseSlug = parsed.data.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;

  const created = await prisma.event.create({
    data: {
      slug,
      title: parsed.data.title,
      subtitle: parsed.data.subtitle,
      description: parsed.data.description,
      clubId: parsed.data.clubId,
      category: parsed.data.category,
      department: parsed.data.department,
      day: parsed.data.day,
      startTime: parsed.data.startTime,
      endTime: parsed.data.endTime,
      venue: parsed.data.venue,
      feeInr: parsed.data.feeInr,
      prizePool: parsed.data.prizePool,
      minTeamSize: parsed.data.minTeamSize,
      maxTeamSize: Math.max(parsed.data.minTeamSize, parsed.data.maxTeamSize),
      capacity: parsed.data.capacity,
      rulesJson: JSON.stringify(parsed.data.rules),
      featured: false,
      imageGradient: "from-amber-500/25 via-rose-500/15 to-stone-500/20",
    },
    include: { club: true },
  });

  return NextResponse.json({ event: created }, { status: 201 });
}
