import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed-data";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureDatabaseSeeded();

  const [clubs, events] = await Promise.all([
    prisma.club.findMany({
      orderBy: { points: "desc" },
      include: {
        events: true,
        _count: { select: { followers: true, events: true } },
      },
    }),
    prisma.event.findMany({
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
      orderBy: [{ featured: "desc" }, { day: "asc" }],
    }),
  ]);

  const formattedClubs = clubs.map((c) => ({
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

  const formattedEvents = events.map((e) => ({
    ...e,
    rules: JSON.parse(e.rulesJson) as string[],
  }));

  return <HomeClient clubs={formattedClubs} events={formattedEvents} />;
}
