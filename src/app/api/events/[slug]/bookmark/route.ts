import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to save events to your schedule." },
      { status: 401 }
    );
  }

  const { slug } = await context.params;
  const event = await prisma.event.findUnique({ where: { slug } });
  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const existing = await prisma.scheduleBookmark.findUnique({
    where: { userId_eventId: { userId: user.id, eventId: event.id } },
  });

  if (existing) {
    await prisma.scheduleBookmark.delete({ where: { id: existing.id } });
    return NextResponse.json({ bookmarked: false, eventId: event.id });
  } else {
    await prisma.scheduleBookmark.create({
      data: { userId: user.id, eventId: event.id },
    });
    return NextResponse.json({ bookmarked: true, eventId: event.id });
  }
}
