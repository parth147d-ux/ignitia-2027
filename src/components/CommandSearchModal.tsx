"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Calendar, Search, Sparkles, X } from "lucide-react";
import type { ClubDTO, EventDTO } from "@/types/ignitia";
import { useIgnitia } from "./IgnitiaProvider";

const DEPTS = ["CS", "AI", "AIML", "DS", "BBA"];

export function CommandSearchModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { setSelectedEvent } = useIgnitia();
  const [query, setQuery] = useState("");
  const [events, setEvents] = useState<EventDTO[]>([]);
  const [clubs, setClubs] = useState<ClubDTO[]>([]);

  useEffect(() => {
    if (!isOpen || events.length > 0) return;
    Promise.all([
      fetch("/api/events").then((r) => r.json()),
      fetch("/api/clubs").then((r) => r.json()),
    ])
      .then(([evData, clData]) => {
        setEvents(evData.events || []);
        setClubs(clData.clubs || []);
      })
      .catch(() => {});
  }, [isOpen, events.length]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const matchedEvents = events
    .filter(
      (e) =>
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.subtitle.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q) ||
        (e.club?.name.toLowerCase().includes(q) ?? false)
    )
    .slice(0, 6);

  const matchedClubs = clubs
    .filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.tagline.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    )
    .slice(0, 4);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 p-4 pt-20 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-amber-400/30 bg-[#080d1a] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-3.5">
          <Search className="h-5 w-5 text-amber-400" />
          <input
            autoFocus
            type="text"
            placeholder="Search singing, treasure hunt, hide & seek, prompt, Navrang, CS, BBA..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] space-y-5 overflow-y-auto p-4">
          {/* Quick Department Jump */}
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Departments
            </p>
            <div className="flex flex-wrap gap-2">
              {DEPTS.map((dept) => (
                <button
                  key={dept}
                  onClick={() => {
                    onClose();
                    router.push(`/events?dept=${dept}`);
                  }}
                  className="rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-1.5 font-mono text-xs font-bold text-amber-300 transition hover:border-amber-400 hover:bg-amber-400/10"
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>

          {/* Matching Events */}
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Events ({matchedEvents.length})
            </p>
            <div className="space-y-1.5">
              {matchedEvents.map((ev) => (
                <button
                  key={ev.id}
                  onClick={() => {
                    onClose();
                    setSelectedEvent(ev);
                  }}
                  className="flex w-full items-center justify-between rounded-xl border border-transparent px-3 py-2.5 text-left transition hover:border-amber-400/30 hover:bg-slate-900/90"
                >
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 shrink-0 text-amber-400" />
                    <div>
                      <p className="text-sm font-bold text-white">{ev.title}</p>
                      <p className="text-xs text-slate-400">
                        {ev.club?.name} • {ev.department} • {ev.prizePool}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-amber-300">
                    {ev.feeInr === 0 ? "FREE" : `₹${ev.feeInr}`}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Matching Clubs */}
          {matchedClubs.length > 0 && (
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Clubs
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {matchedClubs.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      onClose();
                      router.push(`/clubs/${c.slug}`);
                    }}
                    className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-2.5 text-left transition hover:border-amber-400/40"
                  >
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                      <span className="text-xs font-bold text-white">
                        {c.name}
                      </span>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
