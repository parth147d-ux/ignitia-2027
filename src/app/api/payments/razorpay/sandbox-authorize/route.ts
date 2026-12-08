import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { signSandboxPayment } from "@/lib/razorpay";

const SandboxAuthorizeSchema = z.object({
  orderId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  method: z.enum(["UPI", "CARD", "NETBANKING"]).default("UPI"),
});

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = SandboxAuthorizeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const order = await prisma.order.findFirst({
    where: {
      id: parsed.data.orderId,
      userId: user.id,
      razorpayOrderId: parsed.data.razorpayOrderId,
      paymentMode: "SANDBOX",
    },
  });

  if (!order) {
    return NextResponse.json(
      { error: "Sandbox order not found." },
      { status: 404 }
    );
  }

  const paymentId = `pay_sandbox_${crypto.randomBytes(6).toString("hex")}`;
  const signature = signSandboxPayment(parsed.data.razorpayOrderId, paymentId);

  return NextResponse.json({
    razorpay_order_id: parsed.data.razorpayOrderId,
    razorpay_payment_id: paymentId,
    razorpay_signature: signature,
    method: parsed.data.method,
  });
}
