import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { verifyGatewaySignature } from "@/lib/razorpay";
import { finalizePaidOrder } from "@/lib/tickets";

const VerifySchema = z.object({
  orderId: z.string().min(1),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = VerifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Incomplete payment verification payload." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findFirst({
      where: {
        id: parsed.data.orderId,
        userId: user.id,
        razorpayOrderId: parsed.data.razorpay_order_id,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const mode = order.paymentMode === "RAZORPAY" ? "RAZORPAY" : "SANDBOX";
    const isValid = verifyGatewaySignature({
      mode,
      orderId: parsed.data.razorpay_order_id,
      paymentId: parsed.data.razorpay_payment_id,
      signature: parsed.data.razorpay_signature,
    });

    if (!isValid) {
      await prisma.order.update({
        where: { id: order.id },
        data: { status: "FAILED" },
      });
      return NextResponse.json(
        { error: "Payment signature verification failed!" },
        { status: 400 }
      );
    }

    const completed = await finalizePaidOrder({
      orderId: order.id,
      paymentId: parsed.data.razorpay_payment_id,
      signature: parsed.data.razorpay_signature,
    });

    return NextResponse.json({
      verified: true,
      order: completed,
    });
  } catch (err) {
    console.error("Verify payment error:", err);
    return NextResponse.json(
      { error: "Payment verification encountered an error." },
      { status: 500 }
    );
  }
}
