"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  MapPin,
  QrCode,
  Receipt,
  Sparkles,
  Ticket,
  User,
} from "lucide-react";
import { useIgnitia } from "@/components/IgnitiaProvider";
import type { TicketDTO } from "@/types/ignitia";

interface OrderDTO {
  id: string;
  orderCode: string;
  amountInr: number;
  status: string;
  paymentMode: string;
  razorpayPaymentId: string | null;
  createdAt: string;
  items: Array<{ id: string; title: string; unitPriceInr: number; quantity: number }>;
}

export default function DashboardPage() {
  const { user, setIsAuthOpen, followedClubIds, bookmarkedEventIds } =
    useIgnitia();
  const [tickets, setTickets] = useState<TicketDTO[]>([]);
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    fetch("/api/tickets", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        setTickets(data.tickets || []);
        setOrders(data.orders || []);
      })
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="rounded-3xl border border-slate-800 bg-[#0b1022] p-8">
          <QrCode className="mx-auto h-12 w-12 text-sky-400" />
          <h1 className="mt-4 text-2xl font-black text-white">
            Sign In with Your Roll No. &amp; User ID
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            View your IGNITIA 2027 event tickets, Razorpay receipts, and
            club memberships.
          </p>
          <button
            onClick={() => setIsAuthOpen(true)}
            className="mt-6 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-6 py-3 text-sm font-extrabold text-slate-950"
          >
            Sign In with Roll No.
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      {/* Profile Banner */}
      <div className="flex flex-col justify-between gap-6 rounded-3xl border border-slate-800 bg-gradient-to-r from-[#0e1630] to-[#0a0f21] p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-300">
            <User className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">{user.name}</h1>
            <p className="text-xs text-zinc-400">
              Roll No: <span className="font-mono text-amber-300">{user.rollNumber}</span> • User ID:{" "}
              <span className="font-mono text-amber-300">{user.userIdCode}</span> • {user.college} ({user.department}, {user.year})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 text-xs">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-2.5">
            <span className="text-slate-400">Tickets: </span>
            <strong className="text-emerald-300">{tickets.length}</strong>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-2.5">
            <span className="text-slate-400">Followed Clubs: </span>
            <strong className="text-sky-300">{followedClubIds.length}</strong>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-2.5">
            <span className="text-slate-400">Saved Schedule: </span>
            <strong className="text-amber-300">
              {bookmarkedEventIds.length}
            </strong>
          </div>
        </div>
      </div>

      {/* Digital QR Passes */}
      <div className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-2xl font-black text-white">
            <Ticket className="h-6 w-6 text-amber-400" />
            My Event Tickets
          </h2>
          <Link
            href="/events"
            className="text-xs font-bold text-amber-300 hover:underline"
          >
            + Join More Events
          </Link>
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-slate-400">Loading your passes...</p>
        ) : tickets.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-slate-800 bg-[#0b1022]/80 p-10 text-center">
            <Sparkles className="mx-auto h-10 w-10 text-slate-600" />
            <p className="mt-3 text-base font-bold text-white">
              No tickets yet
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Join any free or paid event to generate your QR entry ticket.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Link
                href="/events"
                className="rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-extrabold text-slate-950"
              >
                Browse Events
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {tickets.map((t) => (
              <div
                key={t.id}
                className="overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0b1022] shadow-xl"
              >
                <div className="flex items-center justify-between border-b border-slate-800 bg-gradient-to-r from-sky-500/15 to-fuchsia-500/15 px-5 py-3">
                  <span className="font-mono text-xs font-bold text-sky-300">
                    {t.ticketCode}
                  </span>
                  <span
                    className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      t.checkedIn
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-sky-500/20 text-sky-300"
                    }`}
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    {t.checkedIn ? "CHECKED IN" : "VALID PASS"}
                  </span>
                </div>

                <div className="p-5">
                  <h3 className="text-lg font-extrabold text-white">
                    {t.title}
                  </h3>
                  {t.teamName && (
                    <p className="mt-0.5 text-xs font-semibold text-fuchsia-300">
                      Squad: {t.teamName}
                    </p>
                  )}

                  <div className="mt-3 space-y-1.5 text-xs text-slate-400">
                    <p className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-sky-400" />
                      {t.scheduleText}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-fuchsia-400" />
                      {t.venue}
                    </p>
                  </div>

                  {t.qrSvg && (
                    <div className="mt-5 flex flex-col items-center rounded-xl bg-white p-3">
                      <div
                        className="h-36 w-36 [&>svg]:h-full [&>svg]:w-full"
                        dangerouslySetInnerHTML={{ __html: t.qrSvg }}
                      />
                      <p className="mt-1 font-mono text-[10px] font-bold text-slate-700">
                        {t.ticketCode}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Payment Receipts */}
      {orders.length > 0 && (
        <div className="mt-12">
          <h2 className="flex items-center gap-2 text-xl font-black text-white">
            <Receipt className="h-5 w-5 text-sky-400" />
            Order &amp; Razorpay Receipts
          </h2>
          <div className="mt-4 space-y-3">
            {orders.map((o) => (
              <div
                key={o.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-[#0b1022]/90 px-5 py-4 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-white">
                      {o.orderCode}
                    </span>
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                      {o.status} ({o.paymentMode})
                    </span>
                  </div>
                  <p className="mt-1 text-slate-400">
                    {o.items.map((i) => i.title).join(", ")}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-extrabold text-white">
                    {o.amountInr === 0 ? "FREE" : `₹${o.amountInr}`}
                  </p>
                  {o.razorpayPaymentId && (
                    <p className="font-mono text-[10px] text-slate-500">
                      {o.razorpayPaymentId}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
