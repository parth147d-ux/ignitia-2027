import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed-data";
import { ClubsClient } from "@/components/ClubsClient";

export const dynamic = "force-dynamic";

export default async function ClubsPage() {
  await ensureDatabaseSeeded();
  const clubs = await prisma.club.findMany({
    orderBy: { points: "desc" },
    include: {
      events: true,
      _count: { select: { followers: true, events: true } },
    },
  });

  const formatted = clubs.map((c) => ({
    ...c,
    highlights: JSON.parse(c.highlightsJson) as string[],
    followerCount: c._count.followers + c.memberCount,
    eventCount: c._count.events,
    isFollowing: false,
    events: c.events.map((e) => ({
      ...e,
      rules: JSON.parse(e.rulesJson) as string[],
    })),
  }));

  return <ClubsClient clubs={formatted} />;
}
