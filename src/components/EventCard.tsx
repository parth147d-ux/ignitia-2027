"use client";

import {
  Award,
  Bookmark,
  Calendar,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react";
import type { EventDTO } from "@/types/ignitia";
import { useIgnitia } from "./IgnitiaProvider";
import { TiltCard } from "./TiltCard";

export function EventCard({ event }: { event: EventDTO }) {
  const { setSelectedEvent, bookmarkedEventIds, toggleBookmarkEvent } =
    useIgnitia();
  const isBookmarked = bookmarkedEventIds.includes(event.id);
  const spotsLeft = Math.max(0, event.capacity - event.registeredCount);

  return (
    <TiltCard className="h-full rounded-2xl">
      <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0b1222]/95 transition duration-300 hover:border-amber-400/50 hover:shadow-xl hover:shadow-amber-500/10">
        <div
          className={`relative border-b border-zinc-800/80 bg-gradient-to-br ${event.imageGradient} p-5`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full border border-white/15 bg-black/50 px-2.5 py-1 text-[11px] font-semibold text-amber-200 backdrop-blur">
                {event.club?.name || event.category}
              </span>
              <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                {event.department === "ALL" ? "ALL DEPTS" : event.department}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {event.featured && (
                <span className="flex items-center gap-1 rounded-full bg-rose-500/25 px-2 py-0.5 text-[10px] font-bold text-rose-200">
                  <Sparkles className="h-3 w-3" />
                  FEATURED
                </span>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleBookmarkEvent(event.slug);
                }}
                className={`rounded-lg p-1.5 backdrop-blur transition ${
                  isBookmarked
                    ? "bg-amber-400/25 text-amber-300"
                    : "bg-black/40 text-zinc-300 hover:bg-black/70 hover:text-white"
                }`}
                title="Bookmark to My Schedule"
              >
                <Bookmark
                  className={`h-4 w-4 ${isBookmarked ? "fill-amber-300" : ""}`}
                />
              </button>
            </div>
          </div>

          <h3 className="mt-3 text-lg font-extrabold text-white transition group-hover:text-amber-300">
            {event.title}
          </h3>
          <p className="mt-1 line-clamp-1 text-xs text-zinc-200/85">
            {event.subtitle}
          </p>
        </div>

        <div className="flex flex-1 flex-col justify-between p-5">
          <div className="space-y-2.5 text-xs text-zinc-300">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-zinc-400">
                <Calendar className="h-3.5 w-3.5 text-amber-400" />
                Day {event.day} • {event.startTime}
              </span>
              <span className="flex items-center gap-1 font-semibold text-amber-300">
                <Award className="h-3.5 w-3.5" />
                {event.prizePool}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-zinc-400">
                <MapPin className="h-3.5 w-3.5 text-rose-400" />
                <span className="max-w-[165px] truncate">{event.venue}</span>
              </span>
              <span className="flex items-center gap-1 text-zinc-400">
                <Users className="h-3.5 w-3.5 text-emerald-400" />
                {event.maxTeamSize === 1
                  ? "Solo"
                  : `${event.minTeamSize}-${event.maxTeamSize} Team`}
              </span>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-zinc-800/80 pt-4">
            <div>
              <p className="text-sm font-extrabold text-white">
                {event.feeInr === 0 ? "FREE" : `₹${event.feeInr}`}
              </p>
              <p className="text-[11px] text-zinc-400">
                {spotsLeft} / {event.capacity} slots left
              </p>
            </div>

            <button
              onClick={() => setSelectedEvent(event)}
              className="rounded-xl border border-amber-400/35 bg-amber-400/10 px-4 py-2 text-xs font-bold text-amber-300 transition hover:bg-amber-400 hover:text-slate-950"
            >
              Details &amp; Join
            </button>
          </div>
        </div>
      </div>
    </TiltCard>
  );
}
