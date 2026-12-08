"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Filter, Search } from "lucide-react";
import type { ClubDTO, EventDTO } from "@/types/ignitia";
import { EventCard } from "./EventCard";

const DEPARTMENTS = ["ALL", "CS", "AI", "AIML", "DS", "BBA"];

export function EventsClient({
  events,
  clubs,
}: {
  events: EventDTO[];
  clubs: Pick<ClubDTO, "id" | "slug" | "name">[];
}) {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [department, setDepartment] = useState("ALL");
  const [clubSlug, setClubSlug] = useState("ALL");
  const [day, setDay] = useState<string>("ALL");
  const [pricing, setPricing] = useState<"ALL" | "FREE" | "PAID">("ALL");

  useEffect(() => {
    const deptParam = searchParams.get("dept");
    if (deptParam && DEPARTMENTS.includes(deptParam.toUpperCase())) {
      setDepartment(deptParam.toUpperCase());
    }
  }, [searchParams]);

  const categories = [
    "ALL",
    ...Array.from(new Set(events.map((e) => e.category))),
  ];

  const filtered = events.filter((e) => {
    if (category !== "ALL" && e.category !== category) return false;
    if (
      department !== "ALL" &&
      e.department !== department &&
      e.department !== "ALL"
    )
      return false;
    if (clubSlug !== "ALL" && e.club?.slug !== clubSlug) return false;
    if (day !== "ALL" && String(e.day) !== day) return false;
    if (pricing === "FREE" && e.feeInr !== 0) return false;
    if (pricing === "PAID" && e.feeInr === 0) return false;
    const q = search.trim().toLowerCase();
    if (
      q &&
      !e.title.toLowerCase().includes(q) &&
      !e.subtitle.toLowerCase().includes(q) &&
      !(e.club?.name.toLowerCase().includes(q) ?? false) &&
      !e.venue.toLowerCase().includes(q) &&
      !e.department.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
            IGNITIA 2027 • Clubs &amp; Departments
          </span>
          <h1 className="mt-1 text-4xl font-black text-white">
            Explore All Programs ({events.length})
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">
            Filter by department (CS, AI, AIML, DS, BBA), club (Navrang, Disha,
            Prayas, Swar &amp; more), fest day, or entry fee.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search singing, treasure hunt, prompt..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Department Pills */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-bold uppercase tracking-wider text-zinc-400">
          Department:
        </span>
        {DEPARTMENTS.map((dept) => (
          <button
            key={dept}
            onClick={() => setDepartment(dept)}
            className={`rounded-xl px-3.5 py-1.5 font-mono text-xs font-bold transition ${
              department === dept
                ? "bg-amber-400 text-slate-950"
                : "border border-zinc-800 bg-zinc-900/80 text-zinc-300 hover:border-amber-400/50"
            }`}
          >
            {dept === "ALL" ? "ALL DEPTS" : dept}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-zinc-800/80 bg-[#0b0d14]/90 p-4">
        <span className="flex items-center gap-1.5 text-xs font-bold text-zinc-400">
          <Filter className="h-3.5 w-3.5 text-amber-400" />
          Refine:
        </span>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-semibold text-white focus:border-amber-400 focus:outline-none"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === "ALL" ? "All Categories" : cat}
            </option>
          ))}
        </select>

        <select
          value={clubSlug}
          onChange={(e) => setClubSlug(e.target.value)}
          className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-semibold text-white focus:border-amber-400 focus:outline-none"
        >
          <option value="ALL">All 8 Clubs</option>
          {clubs.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>

        <div className="flex gap-1">
          {["ALL", "1", "2", "3"].map((d) => (
            <button
              key={d}
              onClick={() => setDay(d)}
              className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                day === d
                  ? "bg-amber-400 text-slate-950"
                  : "border border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-600"
              }`}
            >
              {d === "ALL" ? "All Days" : `Day ${d}`}
            </button>
          ))}
        </div>

        <div className="flex gap-1">
          {(["ALL", "FREE", "PAID"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPricing(p)}
              className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                pricing === p
                  ? "bg-rose-500 text-white"
                  : "border border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-600"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-12 text-center">
          <p className="text-base font-bold text-white">
            No programs match those filters
          </p>
          <button
            onClick={() => {
              setSearch("");
              setCategory("ALL");
              setDepartment("ALL");
              setClubSlug("ALL");
              setDay("ALL");
              setPricing("ALL");
            }}
            className="mt-4 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((ev) => (
            <EventCard key={ev.id} event={ev} />
          ))}
        </div>
      )}
    </div>
  );
}
