"use client";

import { useState } from "react";
import {
  Award,
  Bookmark,
  Calendar,
  MapPin,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import { useIgnitia } from "./IgnitiaProvider";

export function EventDetailModal() {
  const {
    selectedEvent,
    setSelectedEvent,
    addToCart,
    bookmarkedEventIds,
    toggleBookmarkEvent,
  } = useIgnitia();
  const [teamName, setTeamName] = useState("");
  const [membersText, setMembersText] = useState("");

  if (!selectedEvent) return null;

  const isTeamEvent = selectedEvent.maxTeamSize > 1;
  const isBookmarked = bookmarkedEventIds.includes(selectedEvent.id);
  const spotsLeft = Math.max(
    0,
    selectedEvent.capacity - selectedEvent.registeredCount
  );
  const fillPct = Math.min(
    100,
    Math.round((selectedEvent.registeredCount / selectedEvent.capacity) * 100)
  );

  function handleRegister() {
    if (!selectedEvent) return;
    const members = membersText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    addToCart({
      key: `EVENT:${selectedEvent.id}`,
      itemType: "EVENT",
      id: selectedEvent.id,
      title: selectedEvent.title,
      subtitle: `Day ${selectedEvent.day} • ${selectedEvent.startTime} • ${
        selectedEvent.club?.name ?? "IGNITIA Club"
      }`,
      unitPriceInr: selectedEvent.feeInr,
      quantity: 1,
      teamName: isTeamEvent ? teamName || "Campus Squad" : undefined,
      teamMembers: isTeamEvent ? members : undefined,
    });
    setSelectedEvent(null);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-amber-500/30 bg-[#0a0c14] shadow-2xl">
        <div
          className={`bg-gradient-to-r ${selectedEvent.imageGradient} border-b border-zinc-800 p-6`}
        >
          <button
            onClick={() => setSelectedEvent(null)}
            className="absolute right-4 top-4 rounded-lg bg-black/50 p-1.5 text-zinc-200 hover:bg-black/80"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-black/50 px-3 py-1 text-xs font-semibold text-amber-300 backdrop-blur">
              {selectedEvent.club?.name || selectedEvent.category}
            </span>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white">
              {selectedEvent.department === "ALL"
                ? "All Departments"
                : `${selectedEvent.department} Dept`}
            </span>
            <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
              {selectedEvent.feeInr === 0
                ? "FREE ENTRY"
                : `₹${selectedEvent.feeInr} / ${
                    isTeamEvent ? "Squad" : "Participant"
                  }`}
            </span>
          </div>

          <h2 className="mt-3 text-2xl font-black text-white">
            {selectedEvent.title}
          </h2>
          <p className="mt-1 text-sm text-zinc-200/90">
            {selectedEvent.subtitle}
          </p>
        </div>

        <div className="space-y-5 p-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3">
              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <Calendar className="h-3.5 w-3.5 text-amber-400" />
                Timing
              </div>
              <p className="mt-1 text-xs font-semibold text-white">
                Day {selectedEvent.day} • {selectedEvent.startTime}
              </p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3">
              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <MapPin className="h-3.5 w-3.5 text-rose-400" />
                Venue
              </div>
              <p className="mt-1 text-xs font-semibold text-white">
                {selectedEvent.venue}
              </p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3">
              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <Award className="h-3.5 w-3.5 text-amber-400" />
                Recognition
              </div>
              <p className="mt-1 text-xs font-semibold text-amber-300">
                {selectedEvent.prizePool}
              </p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3">
              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <Users className="h-3.5 w-3.5 text-emerald-400" />
                Team Size
              </div>
              <p className="mt-1 text-xs font-semibold text-white">
                {selectedEvent.minTeamSize === selectedEvent.maxTeamSize
                  ? `${selectedEvent.minTeamSize} Member`
                  : `${selectedEvent.minTeamSize}–${selectedEvent.maxTeamSize} Members`}
              </p>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="text-zinc-400">Live Slot Availability</span>
              <span className="font-semibold text-amber-300">
                {spotsLeft} slots open ({selectedEvent.registeredCount}/
                {selectedEvent.capacity})
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-500"
                style={{ width: `${fillPct}%` }}
              />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white">Program Overview</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">
              {selectedEvent.description}
            </p>
          </div>

          {selectedEvent.rules.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-white">
                Guidelines &amp; Format
              </h3>
              <ul className="mt-2 space-y-1.5">
                {selectedEvent.rules.map((rule, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs text-zinc-300"
                  >
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {isTeamEvent && (
            <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Squad Details (Roll No. Verified)
              </p>
              <input
                type="text"
                placeholder="Squad Name (e.g., Disha Seekers)"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Teammate Names / Roll Nos (comma-separated)"
                value={membersText}
                onChange={(e) => setMembersText(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={handleRegister}
              disabled={spotsLeft === 0}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" />
              {spotsLeft === 0
                ? "Program Full"
                : selectedEvent.feeInr === 0
                ? "Confirm Free Participation"
                : `Add to Cart • ₹${selectedEvent.feeInr}`}
            </button>

            <button
              onClick={() => toggleBookmarkEvent(selectedEvent.slug)}
              className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                isBookmarked
                  ? "border-amber-400/50 bg-amber-500/15 text-amber-300"
                  : "border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-zinc-500 hover:text-white"
              }`}
            >
              <Bookmark
                className={`h-4 w-4 ${isBookmarked ? "fill-amber-400" : ""}`}
              />
              {isBookmarked ? "Saved" : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
