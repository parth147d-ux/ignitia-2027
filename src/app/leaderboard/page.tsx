import Link from "next/link";
import { Crown, Flame, Medal, Trophy, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed-data";
import { ClubIcon } from "@/components/ClubIcon";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  await ensureDatabaseSeeded();
  const clubs = await prisma.club.findMany({
    orderBy: { points: "desc" },
    include: {
      _count: { select: { followers: true, events: true } },
    },
  });

  const maxPoints = clubs[0]?.points || 1500;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
          <Trophy className="h-3.5 w-3.5" />
          Live Fest Cup Standings
        </span>
        <h1 className="mt-3 text-4xl font-black text-white">
          Club Championship Leaderboard
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-zinc-400">
          Points are awarded across program participation, podium finishes, and
          community engagement throughout IGNITIA 2027.
        </p>
      </div>

      {/* Top 3 Podium */}
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {clubs.slice(0, 3).map((club, idx) => (
          <Link
            key={club.id}
            href={`/clubs/${club.slug}`}
            className={`relative rounded-3xl border p-6 transition hover:-translate-y-1 ${
              idx === 0
                ? "border-amber-400/60 bg-gradient-to-b from-amber-500/15 to-[#0b1022] shadow-xl shadow-amber-500/10"
                : "border-slate-800 bg-[#0b1022]/90"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-sm font-black text-amber-300">
                #{idx + 1}
              </span>
              {idx === 0 ? (
                <Crown className="h-6 w-6 text-amber-400" />
              ) : (
                <Medal className="h-5 w-5 text-slate-400" />
              )}
            </div>

            <div className="mt-4 flex items-center gap-3">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: `${club.accentColor}20`,
                  color: club.accentColor,
                }}
              >
                <ClubIcon name={club.iconName} className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-white">
                  {club.name}
                </h2>
                <p className="text-xs text-slate-400">{club.category}</p>
              </div>
            </div>

            <div className="mt-5 flex items-baseline justify-between border-t border-slate-800 pt-4">
              <span className="text-2xl font-black text-amber-300">
                {club.points} pts
              </span>
              <span className="text-xs text-slate-400">
                {club._count.events} Events
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Full Table */}
      <div className="mt-10 space-y-3">
        {clubs.map((club, idx) => {
          const pct = Math.round((club.points / maxPoints) * 100);
          return (
            <Link
              key={club.id}
              href={`/clubs/${club.slug}`}
              className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-[#0b1022]/90 p-4 transition hover:border-slate-600 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4">
                <span className="w-7 text-center font-mono text-sm font-bold text-slate-400">
                  #{idx + 1}
                </span>
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: `${club.accentColor}20`,
                    color: club.accentColor,
                  }}
                >
                  <ClubIcon name={club.iconName} className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{club.name}</h3>
                  <p className="text-xs text-slate-400">
                    Lead: {club.leadName} • {club.category}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="hidden w-40 sm:block">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: club.accentColor,
                      }}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Users className="h-3.5 w-3.5" />
                  {club.memberCount + club._count.followers}
                </div>
                <div className="flex min-w-[85px] items-center justify-end gap-1 font-mono text-sm font-extrabold text-amber-300">
                  <Flame className="h-4 w-4" />
                  {club.points}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
