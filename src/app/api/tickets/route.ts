import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateQrSvg } from "@/lib/tickets";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [tickets, orders] = await Promise.all([
    prisma.ticket.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.findMany({
      where: { userId: user.id },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const ticketsWithQr = await Promise.all(
    tickets.map(async (t) => {
      const qrPayload = JSON.stringify({
        code: t.ticketCode,
        holder: t.holderName,
        title: t.title,
      });
      const qrSvg = await generateQrSvg(qrPayload);
      return { ...t, qrSvg };
    })
  );

  return NextResponse.json({ tickets: ticketsWithQr, orders });
}
