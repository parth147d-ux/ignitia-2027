import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed-data";

export async function GET() {
  await ensureDatabaseSeeded();
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({
      user: null,
      followedClubIds: [],
      bookmarkedEventIds: [],
      ticketCount: 0,
    });
  }

  const [follows, bookmarks, ticketCount] = await Promise.all([
    prisma.clubFollow.findMany({
      where: { userId: user.id },
      select: { clubId: true },
    }),
    prisma.scheduleBookmark.findMany({
      where: { userId: user.id },
      select: { eventId: true },
    }),
    prisma.ticket.count({ where: { userId: user.id } }),
  ]);

  return NextResponse.json({
    user,
    followedClubIds: follows.map((f) => f.clubId),
    bookmarkedEventIds: bookmarks.map((b) => b.eventId),
    ticketCount,
  });
}
