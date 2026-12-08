"use client";

import { useState } from "react";
import { Bookmark, Calendar, Clock, MapPin } from "lucide-react";
import type { EventDTO } from "@/types/ignitia";
import { useIgnitia } from "./IgnitiaProvider";

export function ScheduleClient({ events }: { events: EventDTO[] }) {
  const {
    bookmarkedEventIds,
    toggleBookmarkEvent,
    setSelectedEvent,
    user,
  } = useIgnitia();
  const [activeDay, setActiveDay] = useState<number>(1);
  const [onlyMySchedule, setOnlyMySchedule] = useState(false);

  const visibleEvents = events.filter((ev) => {
    if (ev.day !== activeDay) return false;
    if (onlyMySchedule && !bookmarkedEventIds.includes(ev.id)) return false;
    return true;
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
            IGNITIA 2027 • 3-Day Schedule
          </span>
          <h1 className="mt-1 text-4xl font-black text-white">
            Fest Schedule &amp; Planner
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Bookmark events across all 3 days to curate your personal IGNITIA
            itinerary.
          </p>
        </div>

        <button
          onClick={() => setOnlyMySchedule((v) => !v)}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            onlyMySchedule
              ? "bg-amber-400 text-slate-950"
              : "border border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-400/50"
          }`}
        >
          <Bookmark className="h-4 w-4" />
          My Saved Schedule ({bookmarkedEventIds.length})
        </button>
      </div>

      {/* Day Tabs */}
      <div className="mt-8 grid grid-cols-3 gap-3">
        {[
          { day: 1, title: "Day 1", sub: "Treasure Hunt, Singing & Prayas" },
          { day: 2, title: "Day 2", sub: "Hide & Seek, Navrang & Bands" },
          { day: 3, title: "Day 3", sub: "Nukkad Natak, Chess & Awards" },
        ].map((item) => (
          <button
            key={item.day}
            onClick={() => setActiveDay(item.day)}
            className={`rounded-2xl border p-4 text-left transition ${
              activeDay === item.day
                ? "border-sky-400 bg-sky-500/15 shadow-lg shadow-sky-500/10"
                : "border-slate-800 bg-[#0b1022]/80 hover:border-slate-600"
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
              <Calendar className="h-3.5 w-3.5" />
              {item.title}
            </div>
            <p className="mt-1 text-xs text-slate-400">{item.sub}</p>
          </button>
        ))}
      </div>

      {/* Timeline */}
      <div className="mt-8 space-y-4">
        {visibleEvents.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-10 text-center">
            <p className="text-sm font-semibold text-white">
              {onlyMySchedule
                ? user
                  ? "You haven't bookmarked any events for this day yet."
                  : "Sign in and bookmark events to see your personal itinerary."
                : "No events scheduled for this filter."}
            </p>
          </div>
        ) : (
          visibleEvents.map((ev) => {
            const saved = bookmarkedEventIds.includes(ev.id);
            return (
              <div
                key={ev.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-[#0b1022]/90 p-5 transition hover:border-slate-600 sm:flex-row sm:items-center"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
                  <div className="w-40 shrink-0 rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
                      <Clock className="h-3.5 w-3.5" />
                      {ev.startTime}
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Ends {ev.endTime}
                    </p>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-sky-300">
                        {ev.club?.name}
                      </span>
                      <span className="text-[11px] font-semibold text-amber-300">
                        {ev.prizePool}
                      </span>
                    </div>
                    <h3 className="mt-1 text-lg font-bold text-white">
                      {ev.title}
                    </h3>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
                      <MapPin className="h-3.5 w-3.5 text-fuchsia-400" />
                      {ev.venue}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleBookmarkEvent(ev.slug)}
                    className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                      saved
                        ? "border-amber-400/50 bg-amber-500/15 text-amber-300"
                        : "border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
                    }`}
                  >
                    <Bookmark
                      className={`h-3.5 w-3.5 ${saved ? "fill-amber-300" : ""}`}
                    />
                    {saved ? "Saved" : "Save"}
                  </button>
                  <button
                    onClick={() => setSelectedEvent(ev)}
                    className="rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400"
                  >
                    Register
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
