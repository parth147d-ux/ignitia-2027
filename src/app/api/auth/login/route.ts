import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword, setSessionCookie } from "@/lib/auth";
import { ensureDatabaseSeeded } from "@/lib/seed-data";

const LoginSchema = z.object({
  identifier: z.string().min(2, "Enter your User ID or Roll Number").optional(),
  rollNumber: z.string().optional(),
  userIdCode: z.string().optional(),
  password: z.string().min(1, "Password is required"),
});

export async function POST(req: Request) {
  try {
    await ensureDatabaseSeeded();
    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials format." },
        { status: 400 }
      );
    }

    const rawId = (
      parsed.data.identifier ||
      parsed.data.rollNumber ||
      parsed.data.userIdCode ||
      ""
    ).trim();

    if (!rawId) {
      return NextResponse.json(
        { error: "Enter your User ID or Roll Number." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { rollNumber: rawId.toUpperCase() },
          { userIdCode: rawId },
        ],
      },
    });

    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid User ID / Roll Number or Password." },
        { status: 401 }
      );
    }

    await setSessionCookie(user);
    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        rollNumber: user.rollNumber,
        userIdCode: user.userIdCode,
        email: user.email,
        college: user.college,
        department: user.department,
        year: user.year,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Authentication failed." },
      { status: 500 }
    );
  }
}
