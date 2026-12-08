import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { ensureDatabaseSeeded } from "@/lib/seed-data";

export async function GET() {
  await ensureDatabaseSeeded();
  const user = await getSessionUser();

  const [clubs, follows] = await Promise.all([
    prisma.club.findMany({
      orderBy: { points: "desc" },
      include: {
        events: {
          orderBy: [{ day: "asc" }, { startTime: "asc" }],
        },
        _count: {
          select: { followers: true, events: true },
        },
      },
    }),
    user
      ? prisma.clubFollow.findMany({
          where: { userId: user.id },
          select: { clubId: true },
        })
      : Promise.resolve([]),
  ]);

  const followedSet = new Set(follows.map((f) => f.clubId));

  return NextResponse.json({
    clubs: clubs.map((c) => ({
      ...c,
      highlights: JSON.parse(c.highlightsJson) as string[],
      followerCount: c._count.followers + c.memberCount,
      eventCount: c._count.events,
      isFollowing: followedSet.has(c.id),
    })),
  });
}
