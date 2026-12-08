"use client";

import { useEffect, useRef, useState } from "react";
import {
  Award,
  Bookmark,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MoveHorizontal,
  Users,
} from "lucide-react";
import type { EventDTO } from "@/types/ignitia";
import { useIgnitia } from "./IgnitiaProvider";

function GlowSlideCard({
  event,
  isCenter,
  offset,
  dragOffset,
  onSelect,
}: {
  event: EventDTO;
  isCenter: boolean;
  offset: number;
  dragOffset: number;
  onSelect: () => void;
}) {
  const { bookmarkedEventIds, toggleBookmarkEvent } = useIgnitia();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [cursor, setCursor] = useState({ x: 50, y: 50, active: false });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const isBookmarked = bookmarkedEventIds.includes(event.id);
  const abs = Math.abs(offset);
  const dragShift = dragOffset * 0.45;
  const translateX = offset * 285 + dragShift;
  const translateZ = isCenter ? 95 : -abs * 125;
  const rotateY = offset * -17 + tilt.ry;
  const rotateX = tilt.rx;
  const scale = isCenter ? 1.04 : Math.max(0.76, 1 - abs * 0.13);
  const opacity = abs > 2 ? 0 : isCenter ? 1 : Math.max(0.35, 0.85 - abs * 0.22);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setCursor({ x: px * 100, y: py * 100, active: true });
    setTilt({
      rx: (0.5 - py) * 10,
      ry: (px - 0.5) * 10,
    });
  }

  function handleMouseLeave() {
    setCursor((prev) => ({ ...prev, active: false }));
    setTilt({ rx: 0, ry: 0 });
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onSelect}
      style={{
        transform: `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) rotateX(${rotateX}deg) scale(${scale})`,
        zIndex: 30 - abs,
        opacity,
        pointerEvents: abs > 2 ? "none" : "auto",
      }}
      className={`group absolute w-[300px] select-none rounded-3xl p-[1.5px] transition-all duration-300 ease-out sm:w-[355px] ${
        isCenter
          ? "cursor-pointer shadow-[0_30px_90px_-15px_rgba(245,158,11,0.38)]"
          : "cursor-grab active:cursor-grabbing"
      }`}
    >
      {/* Animated glowing border reacting to cursor */}
      <div
        className="absolute inset-0 rounded-3xl transition-opacity duration-300"
        style={{
          background: cursor.active
            ? `radial-gradient(280px circle at ${cursor.x}% ${cursor.y}%, rgba(251,191,36,0.95), rgba(217,107,0,0.45) 45%, rgba(30,41,59,0.5) 80%)`
            : isCenter
            ? "linear-gradient(135deg, rgba(245,158,11,0.75), rgba(217,107,0,0.35), rgba(51,65,85,0.6))"
            : "linear-gradient(135deg, rgba(51,65,85,0.7), rgba(15,23,42,0.7))",
        }}
      />

      {/* Inner Surface */}
      <div className="relative flex h-[395px] flex-col justify-between overflow-hidden rounded-[22px] bg-gradient-to-b from-[#111c33] via-[#0b1324] to-[#070b15] p-6 text-left">
        {/* Cursor interior spotlight */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: cursor.active ? 1 : 0,
            background: `radial-gradient(320px circle at ${cursor.x}% ${cursor.y}%, rgba(245,158,11,0.16), transparent 60%)`,
          }}
        />

        <div className="relative z-10">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              {event.club?.name}
            </span>
            <div className="flex items-center gap-1.5">
              <span className="rounded-full bg-slate-800/90 px-2.5 py-0.5 font-mono text-[10px] font-bold text-slate-200">
                {event.department === "ALL" ? "ALL DEPTS" : event.department}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleBookmarkEvent(event.slug);
                }}
                className={`rounded-lg p-1.5 transition ${
                  isBookmarked
                    ? "bg-amber-400/20 text-amber-300"
                    : "bg-slate-900/80 text-slate-400 hover:text-white"
                }`}
                title="Save to Schedule"
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${isBookmarked ? "fill-amber-300" : ""}`}
                />
              </button>
            </div>
          </div>

          <h3 className="mt-5 text-2xl font-black leading-tight text-white transition group-hover:text-amber-300">
            {event.title}
          </h3>
          <p className="mt-1.5 text-xs font-medium text-amber-200/80">
            {event.subtitle}
          </p>
          <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-slate-300">
            {event.description}
          </p>
        </div>

        <div className="relative z-10 space-y-3">
          <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Calendar className="h-3.5 w-3.5 text-amber-400" />
              Day {event.day} • {event.startTime}
            </span>
            <span className="flex items-center justify-end gap-1 text-slate-400">
              <Users className="h-3.5 w-3.5 text-emerald-400" />
              {event.maxTeamSize === 1
                ? "Solo"
                : `${event.minTeamSize}-${event.maxTeamSize} Team`}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-500" />
            <span className="truncate">{event.venue}</span>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-black/40 px-4 py-3">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-500">
                Prize
              </p>
              <p className="flex items-center gap-1 text-xs font-extrabold text-amber-300">
                <Award className="h-3.5 w-3.5" />
                {event.prizePool}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-wider text-slate-500">
                Entry
              </p>
              <p className="text-sm font-black text-white">
                {event.feeInr === 0 ? "FREE" : `₹${event.feeInr}`}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-xs font-bold">
            <span className="text-slate-400">
              {Math.max(0, event.capacity - event.registeredCount)} slots left
            </span>
            <span className="text-amber-300 group-hover:underline">
              {isCenter ? "Open & Register →" : "Bring to Front"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function InteractiveArcSlider({ events }: { events: EventDTO[] }) {
  const { setSelectedEvent } = useIgnitia();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [paused, setPaused] = useState(false);
  const dragStartX = useRef(0);
  const didDrag = useRef(false);

  useEffect(() => {
    setActiveIndex(0);
  }, [events.length]);

  useEffect(() => {
    if (paused || isDragging || events.length <= 1) return;
    const id = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % events.length);
    }, 4500);
    return () => clearInterval(id);
  }, [paused, isDragging, events.length]);

  if (events.length === 0) {
    return (
      <div className="rounded-3xl border border-slate-800 bg-[#0b1222]/80 p-12 text-center text-sm text-slate-400">
        No matching events for this filter.
      </div>
    );
  }

  function step(delta: number) {
    setActiveIndex((prev) => (prev + delta + events.length) % events.length);
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    setIsDragging(true);
    didDrag.current = false;
    dragStartX.current = e.clientX;
    setDragOffset(0);
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging) return;
    const delta = e.clientX - dragStartX.current;
    if (Math.abs(delta) > 8) didDrag.current = true;
    setDragOffset(Math.max(-220, Math.min(220, delta)));
  }

  function onPointerUp() {
    if (!isDragging) return;
    if (dragOffset < -55) step(1);
    else if (dragOffset > 55) step(-1);
    setIsDragging(false);
    setDragOffset(0);
  }

  return (
    <div
      className="relative w-full"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        if (isDragging) onPointerUp();
      }}
    >
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        className="relative mx-auto flex h-[450px] w-full items-center justify-center overflow-hidden [perspective:1400px]"
      >
        {events.slice(0, 7).map((ev, idx, arr) => {
          let offset = idx - (activeIndex % arr.length);
          if (offset > Math.floor(arr.length / 2)) offset -= arr.length;
          if (offset < -Math.floor(arr.length / 2)) offset += arr.length;

          const isCenter = offset === 0;

          return (
            <GlowSlideCard
              key={ev.id}
              event={ev}
              isCenter={isCenter}
              offset={offset}
              dragOffset={dragOffset}
              onSelect={() => {
                if (didDrag.current) return;
                if (isCenter) setSelectedEvent(ev);
                else setActiveIndex(idx);
              }}
            />
          );
        })}
      </div>

      {/* Pedestal glow + Interactive Slider Controls */}
      <div className="mx-auto -mt-3 h-3 w-80 rounded-full bg-gradient-to-r from-transparent via-amber-400/40 to-transparent blur-sm" />

      <div className="mt-4 flex flex-wrap items-center justify-center gap-4">
        <button
          onClick={() => step(-1)}
          className="rounded-full border border-slate-700 bg-slate-900/90 p-2.5 text-slate-200 transition hover:border-amber-400 hover:text-amber-300"
          aria-label="Previous slide"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2">
          {events.slice(0, 7).map((ev, idx) => (
            <button
              key={ev.id}
              onClick={() => setActiveIndex(idx)}
              className={`h-2 rounded-full transition-all ${
                idx === activeIndex % Math.min(events.length, 7)
                  ? "w-8 bg-amber-400"
                  : "w-2 bg-slate-700 hover:bg-slate-500"
              }`}
              aria-label={`Slide ${idx + 1}`}
            />
          ))}
        </div>

        <button
          onClick={() => step(1)}
          className="rounded-full border border-slate-700 bg-slate-900/90 p-2.5 text-slate-200 transition hover:border-amber-400 hover:text-amber-300"
          aria-label="Next slide"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <span className="hidden items-center gap-1.5 text-[11px] font-medium text-slate-400 sm:inline-flex">
          <MoveHorizontal className="h-3.5 w-3.5 text-amber-400" />
          Drag cards or hover to glow
        </span>
      </div>
    </div>
  );
}
