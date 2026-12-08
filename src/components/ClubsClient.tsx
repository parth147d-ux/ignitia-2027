"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Mail, Search, Trophy, Users } from "lucide-react";
import type { ClubDTO } from "@/types/ignitia";
import { ClubIcon } from "./ClubIcon";
import { useIgnitia } from "./IgnitiaProvider";

export function ClubsClient({ clubs }: { clubs: ClubDTO[] }) {
  const { followedClubIds, toggleFollowClub } = useIgnitia();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");

  const categories = ["ALL", ...Array.from(new Set(clubs.map((c) => c.category)))];

  const filtered = clubs.filter((c) => {
    const matchesCat = category === "ALL" || c.category === category;
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.tagline.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
            IGNITIA 2027 • Student Communities
          </span>
          <h1 className="mt-1 text-4xl font-black text-white">
            Campus Clubs Directory
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">
            Follow Navrang, Disha, Prayas, Swar &amp; Sangeet, PromptCraft AI,
            BizSphere BBA, ShutterCraft, and Arena &amp; Strategy clubs.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search clubs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-900/90 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              category === cat
                ? "bg-amber-400 text-slate-950"
                : "border border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:border-zinc-600"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {filtered.map((club) => {
          const isFollowing = followedClubIds.includes(club.id);
          return (
            <div
              key={club.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#0b1022]/90 p-6 transition hover:border-slate-600"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10"
                      style={{
                        backgroundColor: `${club.accentColor}20`,
                        color: club.accentColor,
                      }}
                    >
                      <ClubIcon name={club.iconName} className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
                        {club.category}
                      </span>
                      <h2 className="text-xl font-extrabold text-white">
                        {club.name}
                      </h2>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleFollowClub(club.slug)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                      isFollowing
                        ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                        : "bg-slate-800 text-slate-200 hover:bg-sky-500 hover:text-slate-950"
                    }`}
                  >
                    {isFollowing ? "Following ✓" : "+ Follow Club"}
                  </button>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-300">
                  {club.description}
                </p>

                <ul className="mt-4 space-y-1.5">
                  {club.highlights.map((h, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-2 text-xs text-slate-400"
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: club.accentColor }}
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4 text-xs">
                <div className="flex items-center gap-4 text-slate-400">
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-sky-400" />
                    {club.followerCount}
                  </span>
                  <span className="flex items-center gap-1">
                    <Trophy className="h-3.5 w-3.5 text-amber-400" />
                    {club.points} pts
                  </span>
                  <span className="hidden items-center gap-1 sm:flex">
                    <Mail className="h-3.5 w-3.5 text-slate-500" />
                    {club.leadName}
                  </span>
                </div>

                <Link
                  href={`/clubs/${club.slug}`}
                  className="flex items-center gap-1 font-bold text-sky-400 hover:text-sky-300"
                >
                  View {club.eventCount} Events
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
