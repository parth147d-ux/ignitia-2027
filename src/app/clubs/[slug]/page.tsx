import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, Trophy, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed-data";
import { ClubIcon } from "@/components/ClubIcon";
import { EventCard } from "@/components/EventCard";
import { ClubFollowButton } from "@/components/ClubFollowButton";

export const dynamic = "force-dynamic";

export default async function ClubDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await ensureDatabaseSeeded();
  const { slug } = await params;

  const club = await prisma.club.findUnique({
    where: { slug },
    include: {
      events: {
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
      },
      _count: { select: { followers: true } },
    },
  });

  if (!club) notFound();

  const highlights = JSON.parse(club.highlightsJson) as string[];
  const formattedEvents = club.events.map((e) => ({
    ...e,
    rules: JSON.parse(e.rulesJson) as string[],
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link
        href="/clubs"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-sky-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Clubs
      </Link>

      <div className="mt-5 rounded-3xl border border-slate-800 bg-gradient-to-br from-[#0e1630] to-[#080c1b] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/10"
              style={{
                backgroundColor: `${club.accentColor}20`,
                color: club.accentColor,
              }}
            >
              <ClubIcon name={club.iconName} className="h-8 w-8" />
            </div>
            <div>
              <span className="rounded-full bg-white/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-sky-300">
                {club.category} Club
              </span>
              <h1 className="mt-2 text-3xl font-black text-white sm:text-4xl">
                {club.name}
              </h1>
              <p className="mt-1 text-sm text-slate-300">{club.tagline}</p>
            </div>
          </div>

          <ClubFollowButton clubId={club.id} clubSlug={club.slug} />
        </div>

        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-slate-300">
          {club.description}
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Users className="h-4 w-4 text-sky-400" />
              Active Members
            </div>
            <p className="mt-1 text-xl font-extrabold text-white">
              {club.memberCount + club._count.followers}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Trophy className="h-4 w-4 text-amber-400" />
              Championship Points
            </div>
            <p className="mt-1 text-xl font-extrabold text-amber-300">
              {club.points} pts
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Mail className="h-4 w-4 text-fuchsia-400" />
              Club Lead
            </div>
            <p className="mt-1 text-sm font-bold text-white">
              {club.leadName}
            </p>
            <p className="text-xs text-slate-400">{club.leadEmail}</p>
          </div>
        </div>

        {highlights.length > 0 && (
          <div className="mt-6 border-t border-slate-800 pt-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Club Highlights
            </h2>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {highlights.map((item, idx) => (
                <span
                  key={idx}
                  className="rounded-xl border border-slate-800 bg-slate-900/80 px-3.5 py-2 text-xs text-slate-200"
                >
                  ✦ {item}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-10">
        <h2 className="text-2xl font-black text-white">
          Events by {club.name} ({formattedEvents.length})
        </h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {formattedEvents.map((ev) => (
            <EventCard key={ev.id} event={ev} />
          ))}
        </div>
      </div>
    </div>
  );
}
