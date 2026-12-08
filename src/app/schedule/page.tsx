import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed-data";
import { ScheduleClient } from "@/components/ScheduleClient";

export const dynamic = "force-dynamic";

export default async function SchedulePage() {
  await ensureDatabaseSeeded();
  const events = await prisma.event.findMany({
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
    orderBy: [{ day: "asc" }, { startTime: "asc" }],
  });

  return (
    <ScheduleClient
      events={events.map((e) => ({
        ...e,
        rules: JSON.parse(e.rulesJson) as string[],
      }))}
    />
  );
}
