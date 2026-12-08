import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed-data";
import { EventsClient } from "@/components/EventsClient";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  await ensureDatabaseSeeded();
  const [events, clubs] = await Promise.all([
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
      orderBy: [{ featured: "desc" }, { day: "asc" }, { startTime: "asc" }],
    }),
    prisma.club.findMany({
      select: { id: true, slug: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const formattedEvents = events.map((e) => ({
    ...e,
    rules: JSON.parse(e.rulesJson) as string[],
  }));

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-zinc-400">
          Loading IGNITIA 2027 programs...
        </div>
      }
    >
      <EventsClient events={formattedEvents} clubs={clubs} />
    </Suspense>
  );
}
