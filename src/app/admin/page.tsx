"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  IndianRupee,
  PlusCircle,
  QrCode,
  ShieldCheck,
  Ticket,
  Users,
} from "lucide-react";
import { useIgnitia } from "@/components/IgnitiaProvider";

interface AdminStats {
  totalRevenue: number;
  paidOrdersCount: number;
  totalTickets: number;
  checkedInCount: number;
}

interface AdminClub {
  id: string;
  name: string;
}

interface AdminTicket {
  id: string;
  ticketCode: string;
  holderName: string;
  title: string;
  checkedIn: boolean;
}

export default function AdminPage() {
  const { user, setIsAuthOpen, showToast } = useIgnitia();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [clubs, setClubs] = useState<AdminClub[]>([]);
  const [tickets, setTickets] = useState<AdminTicket[]>([]);
  const [ticketCodeInput, setTicketCodeInput] = useState("");
  const [checkinResult, setCheckinResult] = useState<string>("");

  // Create Event Form
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [clubId, setClubId] = useState("");
  const [category, setCategory] = useState("Technical & AI");
  const [department, setDepartment] = useState("ALL");
  const [day, setDay] = useState(1);
  const [startTime, setStartTime] = useState("10:00 AM");
  const [endTime, setEndTime] = useState("01:00 PM");
  const [venue, setVenue] = useState("Block C Auditorium");
  const [feeInr, setFeeInr] = useState(0);
  const [prizePool, setPrizePool] = useState("₹10,000");

  const loadAdminData = useCallback(async () => {
    const res = await fetch("/api/admin/checkin", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    setStats(data.stats);
    setClubs(data.clubs || []);
    setTickets(data.tickets || []);
    if (data.clubs?.[0]?.id) {
      setClubId((prev) => prev || data.clubs[0].id);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "ADMIN") {
      loadAdminData();
    }
  }, [user, loadAdminData]);

  async function handleCheckin(e: React.FormEvent) {
    e.preventDefault();
    setCheckinResult("");
    const res = await fetch("/api/admin/checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticketCode: ticketCodeInput }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Check-in failed", "error");
      return;
    }
    setCheckinResult(
      data.alreadyCheckedIn
        ? `Ticket ${data.ticket.ticketCode} (${data.ticket.holderName}) was already checked in.`
        : `Checked in ${data.ticket.holderName} for "${data.ticket.title}"!`
    );
    showToast("Ticket verified!", "success");
    setTicketCodeInput("");
    loadAdminData();
  }

  async function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        subtitle,
        description,
        clubId,
        category,
        department,
        day: Number(day),
        startTime,
        endTime,
        venue,
        feeInr: Number(feeInr),
        prizePool,
        rules: ["Bring valid college ID card."],
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Could not create event", "error");
      return;
    }
    showToast(`Published event "${data.event.title}"!`, "success");
    setTitle("");
    setSubtitle("");
    setDescription("");
    loadAdminData();
  }

  if (!user || user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="rounded-3xl border border-slate-800 bg-[#0b1022] p-8">
          <ShieldCheck className="mx-auto h-12 w-12 text-fuchsia-400" />
          <h1 className="mt-4 text-2xl font-black text-white">
            Organizer Admin Access Required
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Use the 1-Click &quot;Admin Desk&quot; button in the Sign In modal
            (Roll No: <code className="text-amber-300">ADMIN01</code>) to inspect
            live Razorpay revenue, QR check-in, and event publishing.
          </p>
          <button
            onClick={() => setIsAuthOpen(true)}
            className="mt-6 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-6 py-3 text-sm font-extrabold text-slate-950"
          >
            Sign In as Admin
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="flex items-center gap-3">
        <ShieldCheck className="h-7 w-7 text-fuchsia-400" />
        <div>
          <h1 className="text-3xl font-black text-white">
            IGNITIA 2027 Organizer Console
          </h1>
          <p className="text-xs text-slate-400">
            Gate QR Check-In, Razorpay Analytics &amp; Club Event Publishing
          </p>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="mt-8 grid gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-[#0b1022] p-5">
            <IndianRupee className="h-5 w-5 text-emerald-400" />
            <p className="mt-2 text-2xl font-black text-white">
              ₹{stats.totalRevenue}
            </p>
            <p className="text-xs text-slate-400">Verified Revenue</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-[#0b1022] p-5">
            <Users className="h-5 w-5 text-sky-400" />
            <p className="mt-2 text-2xl font-black text-white">
              {stats.paidOrdersCount}
            </p>
            <p className="text-xs text-slate-400">Completed Orders</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-[#0b1022] p-5">
            <Ticket className="h-5 w-5 text-amber-400" />
            <p className="mt-2 text-2xl font-black text-white">
              {stats.totalTickets}
            </p>
            <p className="text-xs text-slate-400">Minted QR Tickets</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-[#0b1022] p-5">
            <CheckCircle2 className="h-5 w-5 text-fuchsia-400" />
            <p className="mt-2 text-2xl font-black text-white">
              {stats.checkedInCount}
            </p>
            <p className="text-xs text-slate-400">Gate Check-Ins</p>
          </div>
        </div>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        {/* Gate Check-In */}
        <div className="rounded-2xl border border-slate-800 bg-[#0b1022] p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <QrCode className="h-5 w-5 text-sky-400" />
            Gate QR Ticket Verification
          </h2>
          <form onSubmit={handleCheckin} className="mt-4 flex gap-2">
            <input
              type="text"
              required
              placeholder="Enter Ticket Code (e.g. TCK-IGN27-XXXXXX)"
              value={ticketCodeInput}
              onChange={(e) => setTicketCodeInput(e.target.value)}
              className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 font-mono text-xs text-white focus:border-sky-400 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-sky-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-sky-400"
            >
              Check In
            </button>
          </form>
          {checkinResult && (
            <div className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
              {checkinResult}
            </div>
          )}

          <h3 className="mt-6 text-xs font-bold uppercase tracking-wider text-slate-400">
            Recent Issued Tickets
          </h3>
          <div className="mt-3 max-h-64 space-y-2 overflow-y-auto">
            {tickets.length === 0 ? (
              <p className="text-xs text-slate-500">
                No tickets issued yet. Complete a Razorpay checkout to test
                check-in!
              </p>
            ) : (
              tickets.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-mono font-bold text-sky-300">
                      {t.ticketCode}
                    </span>
                    <p className="text-slate-300">
                      {t.holderName} — {t.title}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTicketCodeInput(t.ticketCode)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                      t.checkedIn
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-slate-800 text-slate-200 hover:bg-sky-500 hover:text-slate-950"
                    }`}
                  >
                    {t.checkedIn ? "Checked In" : "Select"}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Publish New Club Event */}
        <div className="rounded-2xl border border-slate-800 bg-[#0b1022] p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <PlusCircle className="h-5 w-5 text-fuchsia-400" />
            Publish New Club Event
          </h2>
          <form onSubmit={handleCreateEvent} className="mt-4 space-y-3">
            <input
              type="text"
              required
              placeholder="Event Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
            />
            <input
              type="text"
              required
              placeholder="Short Subtitle"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
            />
            <textarea
              required
              rows={2}
              placeholder="Event description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
            />
            <div className="grid grid-cols-3 gap-2.5">
              <select
                value={clubId}
                onChange={(e) => setClubId(e.target.value)}
                className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-white"
              >
                {clubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-white"
              >
                <option value="Technical & AI">Technical &amp; AI</option>
                <option value="Campus & Quests">Campus &amp; Quests</option>
                <option value="Cultural">Cultural</option>
                <option value="Music">Music</option>
                <option value="Literary & Oratory">Literary &amp; Oratory</option>
                <option value="Management">Management</option>
                <option value="Media">Media</option>
                <option value="Games & Strategy">Games &amp; Strategy</option>
              </select>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-white"
              >
                <option value="ALL">ALL DEPTS</option>
                <option value="CS">CS</option>
                <option value="AI">AI</option>
                <option value="AIML">AIML</option>
                <option value="DS">DS</option>
                <option value="BBA">BBA</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <select
                value={day}
                onChange={(e) => setDay(Number(e.target.value))}
                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
              >
                <option value={1}>Day 1</option>
                <option value={2}>Day 2</option>
                <option value={3}>Day 3</option>
              </select>
              <input
                type="text"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                placeholder="Start Time"
                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                placeholder="End Time"
                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <input
                type="text"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="Venue"
                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
              />
              <input
                type="number"
                min={0}
                value={feeInr}
                onChange={(e) => setFeeInr(Number(e.target.value))}
                placeholder="Fee (₹)"
                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={prizePool}
                onChange={(e) => setPrizePool(e.target.value)}
                placeholder="Prize Pool"
                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-indigo-500 py-2.5 text-xs font-bold text-white hover:brightness-110"
            >
              Publish Event Live
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
