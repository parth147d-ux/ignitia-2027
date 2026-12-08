import { prisma } from "../src/lib/prisma";
import { runSeed } from "../src/lib/seed-data";

async function main() {
  console.log("Seeding IGNITIA 2027 database...");
  await runSeed();
  const [clubs, events, passes, users] = await Promise.all([
    prisma.club.count(),
    prisma.event.count(),
    prisma.passTier.count(),
    prisma.user.count(),
  ]);
  console.log(
    `Seed complete: ${clubs} clubs, ${events} events, ${passes} pass tiers, ${users} users.`
  );
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
