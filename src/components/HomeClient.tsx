"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Crown,
  QrCode,
  Search,
  Sparkles,
} from "lucide-react";
import type { ClubDTO, EventDTO } from "@/types/ignitia";
import { ClubIcon } from "./ClubIcon";
import { EventCard } from "./EventCard";
import { useIgnitia } from "./IgnitiaProvider";
import { InteractiveArcSlider } from "./InteractiveArcSlider";
import { TiltCard } from "./TiltCard";

const DEPARTMENTS = [
  { code: "ALL", name: "All Depts" },
  { code: "CS", name: "Computer Science" },
  { code: "AI", name: "Artificial Intelligence" },
  { code: "AIML", name: "AI & ML" },
  { code: "DS", name: "Data Science" },
  { code: "BBA", name: "Business Admin" },
];

const FLOW_NODES = [
  {
    id: "dept",
    step: "01",
    title: "Select Dept",
    detail: "CS • AI • AIML • DS • BBA",
    href: "/events",
  },
  {
    id: "club",
    step: "02",
    title: "Pick Club",
    detail: "Navrang • Disha • Prayas • Swar",
    href: "/clubs",
  },
  {
    id: "pay",
    step: "03",
    title: "Razorpay Entry",
    detail: "₹0 to ₹200 Event Fee",
    href: "/events",
  },
  {
    id: "qr",
    step: "04",
    title: "QR Ticket",
    detail: "Roll No. Verified Gate Entry",
    href: "/dashboard",
  },
];

export function HomeClient({
  clubs,
  events,
}: {
  clubs: ClubDTO[];
  events: EventDTO[];
}) {
  const { user, followedClubIds, toggleFollowClub, setIsAuthOpen } =
    useIgnitia();
  const [activeClubTab, setActiveClubTab] = useState<string>("ALL");
  const [sliderDept, setSliderDept] = useState<string>("ALL");
  const [sliderSearch, setSliderSearch] = useState("");
  const [activeNode, setActiveNode] = useState(0);
  const [countdown, setCountdown] = useState({ d: 71, h: 12, m: 40, s: 18 });

  useEffect(() => {
    const target = new Date("2027-02-18T09:00:00+05:30").getTime();
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      setCountdown({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff / 3600000) % 24),
        m: Math.floor((diff / 60000) % 60),
        s: Math.floor((diff / 1000) % 60),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const sliderEvents = events.filter((ev) => {
    const matchesDept =
      sliderDept === "ALL" ||
      ev.department === sliderDept ||
      ev.department === "ALL";
    const q = sliderSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      ev.title.toLowerCase().includes(q) ||
      ev.subtitle.toLowerCase().includes(q) ||
      (ev.club?.name.toLowerCase().includes(q) ?? false);
    return matchesDept && matchesSearch;
  });

  const clubCategories = [
    "ALL",
    ...Array.from(new Set(clubs.map((c) => c.category))),
  ];
  const visibleClubs =
    activeClubTab === "ALL"
      ? clubs
      : clubs.filter((c) => c.category === activeClubTab);

  return (
    <div className="relative overflow-hidden">
      {/* Editorial Hero Section */}
      <section className="relative mx-auto max-w-7xl px-4 pb-10 pt-8 text-center sm:px-6 lg:pt-12">
        <div className="mb-3 flex flex-wrap items-center justify-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-400/10 px-3.5 py-1 text-amber-300">
            <Crown className="h-3.5 w-3.5" />
            PSIT KANPUR
          </span>
          <span className="rounded-full border border-slate-800 bg-slate-900/90 px-3.5 py-1 font-mono text-slate-300">
            {countdown.d}D : {String(countdown.h).padStart(2, "0")}H :{" "}
            {String(countdown.m).padStart(2, "0")}M :{" "}
            {String(countdown.s).padStart(2, "0")}S
          </span>
        </div>

        {/* Giant Display Wordmark + Animated Bezier */}
        <div className="relative mx-auto max-w-5xl py-1">
          <svg
            viewBox="0 0 800 150"
            className="pointer-events-none absolute -top-3 left-0 h-full w-full opacity-55"
            fill="none"
          >
            <path
              d="M 30 115 C 190 10, 340 155, 520 40 C 630 -15, 720 80, 775 28"
              stroke="url(#psitGold)"
              strokeWidth="2.2"
              strokeLinecap="round"
              className="animate-bezier"
            />
            <defs>
              <linearGradient id="psitGold" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.1" />
                <stop offset="50%" stopColor="#fbbf24" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#d96b00" stopOpacity="0.85" />
              </linearGradient>
            </defs>
          </svg>

          <h1 className="relative text-6xl font-black tracking-tighter text-white sm:text-8xl lg:text-[9rem] lg:leading-[0.9]">
            IGNITIA <span className="text-gold-gradient">2027</span>
          </h1>
        </div>

        <p className="mx-auto mt-3 max-w-xl text-sm font-medium text-slate-400 sm:text-base">
          8 Clubs • 16 Events • CS, AI, AIML, DS &amp; BBA • Feb 18–20, 2027
        </p>

        {/* Interactive Search + Dept + Sign-in Bar right above the 3D Slider */}
        <div className="mx-auto mt-7 flex max-w-4xl flex-col gap-3 rounded-2xl border border-slate-800/90 bg-[#0b1222]/90 p-3 backdrop-blur-md md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-400" />
            <input
              type="text"
              placeholder="Search singing, treasure hunt, hide & seek, prompt, Navrang..."
              value={sliderSearch}
              onChange={(e) => setSliderSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-[#060a14] py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {DEPARTMENTS.map((d) => (
              <button
                key={d.code}
                onClick={() => setSliderDept(d.code)}
                className={`rounded-xl px-3 py-2 font-mono text-[11px] font-bold transition ${
                  sliderDept === d.code
                    ? "bg-amber-400 text-slate-950 shadow"
                    : "border border-slate-800 bg-[#060a14] text-slate-300 hover:border-amber-400/50"
                }`}
              >
                {d.code}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-center gap-2">
            {!user ? (
              <button
                onClick={() => setIsAuthOpen(true)}
                className="rounded-xl bg-[#d96b00] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#e5770c]"
              >
                Sign in
              </button>
            ) : (
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-400/10 px-3.5 py-2 text-xs font-bold text-amber-300"
              >
                <QrCode className="h-3.5 w-3.5" />
                {user.rollNumber}
              </Link>
            )}
            <Link
              href="/events"
              className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:border-amber-400"
            >
              All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Full-Width Interactive Draggable 3D Glowing Slider */}
        <div className="mt-4">
          <InteractiveArcSlider events={sliderEvents} />
        </div>
      </section>

      {/* Kinetic Marquee Strip */}
      <div className="relative overflow-hidden border-y border-slate-800/80 bg-[#09101f] py-3">
        <div className="animate-marquee flex items-center gap-8 text-[11px] font-extrabold uppercase tracking-[0.26em] text-slate-400">
          {[...Array(2)].map((_, loopIdx) => (
            <div key={loopIdx} className="flex shrink-0 items-center gap-8">
              <span className="text-amber-300">NAVRANG CLUB</span>
              <span>✦</span>
              <span>TREASURE HUNT &amp; HIDE &amp; SEEK (DISHA)</span>
              <span>✦</span>
              <span className="text-orange-300">PRAYAS ENGLISH CLUB</span>
              <span>✦</span>
              <span>SUR-SANGAM SINGING</span>
              <span>✦</span>
              <span className="text-amber-300">PROMPT ENGINEERING</span>
              <span>✦</span>
              <span>CS • AI • AIML • DS • BBA</span>
              <span>✦</span>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Flow Map */}
      <section className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-slate-800/90 bg-[#0b1222]/90 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
              Campus Entry Flow
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              PSIT Roll No. &amp; User ID Ready
            </span>
          </div>

          <div className="relative mt-6 grid gap-4 md:grid-cols-4">
            <svg
              className="pointer-events-none absolute left-0 top-1/2 hidden h-6 w-full -translate-y-1/2 md:block"
              preserveAspectRatio="none"
            >
              <line
                x1="10%"
                y1="12"
                x2="90%"
                y2="12"
                stroke="#f59e0b"
                strokeOpacity="0.45"
                strokeWidth="1.5"
                className="animate-dash-flow"
              />
            </svg>

            {FLOW_NODES.map((node, i) => (
              <Link
                key={node.id}
                href={node.href}
                onMouseEnter={() => setActiveNode(i)}
                className={`relative z-10 rounded-2xl border p-4 transition ${
                  activeNode === i
                    ? "border-amber-400 bg-[#121c33] shadow-lg shadow-amber-500/10"
                    : "border-slate-800 bg-[#080d1a] hover:border-slate-600"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-amber-400">
                    {node.step}
                  </span>
                  <Sparkles className="h-3.5 w-3.5 text-slate-500" />
                </div>
                <h3 className="mt-2 text-sm font-extrabold text-white">
                  {node.title}
                </h3>
                <p className="mt-1 text-xs text-slate-400">{node.detail}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8 Clubs Grid */}
      <section className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Campus Clubs
            </span>
            <h2 className="mt-1 text-3xl font-black text-white">
              Navrang, Disha, Prayas &amp; More
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {clubCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveClubTab(cat)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeClubTab === cat
                    ? "bg-amber-400 text-slate-950"
                    : "border border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-600"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visibleClubs.map((club) => {
            const isFollowing = followedClubIds.includes(club.id);
            return (
              <TiltCard key={club.id} className="h-full rounded-2xl">
                <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#0b1222]/95 p-5 transition hover:border-amber-400/50">
                  <div>
                    <div className="flex items-center justify-between">
                      <div
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10"
                        style={{
                          backgroundColor: `${club.accentColor}20`,
                          color: club.accentColor,
                        }}
                      >
                        <ClubIcon name={club.iconName} className="h-5 w-5" />
                      </div>
                      <span className="rounded-full border border-slate-800 bg-slate-900 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                        {club.category}
                      </span>
                    </div>

                    <Link href={`/clubs/${club.slug}`}>
                      <h3 className="mt-4 text-lg font-bold text-white hover:text-amber-300">
                        {club.name}
                      </h3>
                    </Link>
                    <p className="mt-1 text-xs text-slate-400">
                      {club.tagline}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-3.5 text-xs">
                    <span className="text-slate-400">
                      <strong className="text-white">{club.eventCount}</strong>{" "}
                      events
                    </span>
                    <button
                      onClick={() => toggleFollowClub(club.slug)}
                      className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                        isFollowing
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-slate-800 text-slate-200 hover:bg-amber-400 hover:text-slate-950"
                      }`}
                    >
                      {isFollowing ? "Following" : "Follow"}
                    </button>
                  </div>
                </div>
              </TiltCard>
            );
          })}
        </div>
      </section>

      {/* Popular Events Grid */}
      <section className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-3xl font-black text-white">Popular Events</h2>
          <Link
            href="/events"
            className="text-sm font-bold text-amber-300 hover:underline"
          >
            All 16 Events →
          </Link>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events
            .filter((e) => e.featured)
            .slice(0, 6)
            .map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
        </div>
      </section>
    </div>
  );
}
