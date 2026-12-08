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
      { error: "Please sign in to follow clubs." },
      { status: 401 }
    );
  }

  const { slug } = await context.params;
  const club = await prisma.club.findUnique({ where: { slug } });
  if (!club) {
    return NextResponse.json({ error: "Club not found" }, { status: 404 });
  }

  const existing = await prisma.clubFollow.findUnique({
    where: {
      userId_clubId: { userId: user.id, clubId: club.id },
    },
  });

  if (existing) {
    await prisma.clubFollow.delete({ where: { id: existing.id } });
    return NextResponse.json({ following: false, clubId: club.id });
  } else {
    await prisma.clubFollow.create({
      data: { userId: user.id, clubId: club.id },
    });
    return NextResponse.json({ following: true, clubId: club.id });
  }
}
