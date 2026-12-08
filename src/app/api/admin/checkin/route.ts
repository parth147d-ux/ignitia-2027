import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const [orders, tickets, clubs, events] = await Promise.all([
    prisma.order.findMany({
      where: { status: "PAID" },
      include: { user: { select: { name: true, email: true } }, items: true },
      orderBy: { paidAt: "desc" },
      take: 25,
    }),
    prisma.ticket.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.club.findMany({ orderBy: { points: "desc" } }),
    prisma.event.findMany({
      include: { club: { select: { name: true } } },
      orderBy: { registeredCount: "desc" },
    }),
  ]);

  const totalRevenue = orders.reduce((acc, o) => acc + o.amountInr, 0);
  const checkedInCount = tickets.filter((t) => t.checkedIn).length;

  return NextResponse.json({
    stats: {
      totalRevenue,
      paidOrdersCount: orders.length,
      totalTickets: tickets.length,
      checkedInCount,
    },
    orders,
    tickets,
    clubs,
    events,
  });
}

const CheckinSchema = z.object({
  ticketCode: z.string().min(3),
});

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = CheckinSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a ticket code" }, { status: 400 });
  }

  const code = parsed.data.ticketCode.trim().toUpperCase();
  const ticket = await prisma.ticket.findUnique({
    where: { ticketCode: code },
  });

  if (!ticket) {
    return NextResponse.json(
      { error: `Ticket ${code} not found.` },
      { status: 404 }
    );
  }

  if (ticket.checkedIn) {
    return NextResponse.json({
      alreadyCheckedIn: true,
      ticket,
    });
  }

  const updated = await prisma.ticket.update({
    where: { id: ticket.id },
    data: {
      checkedIn: true,
      checkedInAt: new Date(),
    },
  });

  return NextResponse.json({
    alreadyCheckedIn: false,
    ticket: updated,
  });
}
