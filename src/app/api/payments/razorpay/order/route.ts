import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { createGatewayOrder } from "@/lib/razorpay";
import { finalizePaidOrder, generateCode } from "@/lib/tickets";

const CartItemSchema = z.object({
  itemType: z.enum(["EVENT", "PASS"]),
  id: z.string().min(1),
  quantity: z.number().int().min(1).max(10).default(1),
  teamName: z.string().optional(),
  teamMembers: z.array(z.string()).optional(),
});

const CreateOrderSchema = z.object({
  items: z.array(CartItemSchema).min(1, "Cart cannot be empty"),
});

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in before checking out." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = CreateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid cart items" },
        { status: 400 }
      );
    }

    const resolvedItems: Array<{
      itemType: "EVENT" | "PASS";
      eventId?: string;
      passTierId?: string;
      title: string;
      unitPriceInr: number;
      quantity: number;
      teamName?: string;
      teamMembersJson?: string;
    }> = [];

    let totalAmountInr = 0;

    for (const reqItem of parsed.data.items) {
      if (reqItem.itemType === "EVENT") {
        const event = await prisma.event.findUnique({
          where: { id: reqItem.id },
        });
        if (!event) {
          return NextResponse.json(
            { error: "One of the selected events no longer exists." },
            { status: 404 }
          );
        }
        if (event.registeredCount + reqItem.quantity > event.capacity) {
          return NextResponse.json(
            { error: `Sorry, "${event.title}" does not have enough slots left.` },
            { status: 409 }
          );
        }

        const lineTotal = event.feeInr * reqItem.quantity;
        totalAmountInr += lineTotal;
        resolvedItems.push({
          itemType: "EVENT",
          eventId: event.id,
          title: event.title,
          unitPriceInr: event.feeInr,
          quantity: reqItem.quantity,
          teamName: reqItem.teamName?.trim() || undefined,
          teamMembersJson: reqItem.teamMembers
            ? JSON.stringify(reqItem.teamMembers.filter(Boolean))
            : undefined,
        });
      } else {
        const passTier = await prisma.passTier.findUnique({
          where: { id: reqItem.id },
        });
        if (!passTier) {
          return NextResponse.json(
            { error: "Selected pass tier not found." },
            { status: 404 }
          );
        }
        const lineTotal = passTier.priceInr * reqItem.quantity;
        totalAmountInr += lineTotal;
        resolvedItems.push({
          itemType: "PASS",
          passTierId: passTier.id,
          title: passTier.name,
          unitPriceInr: passTier.priceInr,
          quantity: reqItem.quantity,
        });
      }
    }

    const orderCode = generateCode("IGN27");

    // If total is ₹0 (Free events only), issue tickets immediately!
    if (totalAmountInr === 0) {
      const freeOrder = await prisma.order.create({
        data: {
          orderCode,
          userId: user.id,
          amountInr: 0,
          status: "PENDING",
          paymentMode: "FREE",
          items: { create: resolvedItems },
        },
      });

      const completed = await finalizePaidOrder({
        orderId: freeOrder.id,
        paymentId: `free_${orderCode}`,
        signature: "free_registration",
      });

      return NextResponse.json({
        freeOrder: true,
        order: completed,
      });
    }

    const gatewayOrder = await createGatewayOrder({
      amountInr: totalAmountInr,
      receipt: orderCode,
      notes: {
        userId: user.id,
        email: user.email,
        orderCode,
      },
    });

    const dbOrder = await prisma.order.create({
      data: {
        orderCode,
        userId: user.id,
        amountInr: totalAmountInr,
        status: "PENDING",
        paymentMode: gatewayOrder.mode,
        razorpayOrderId: gatewayOrder.id,
        items: { create: resolvedItems },
      },
    });

    return NextResponse.json({
      freeOrder: false,
      orderId: dbOrder.id,
      orderCode: dbOrder.orderCode,
      amountInr: dbOrder.amountInr,
      razorpay: {
        orderId: gatewayOrder.id,
        amount: gatewayOrder.amount,
        currency: gatewayOrder.currency,
        keyId: gatewayOrder.keyId,
        mode: gatewayOrder.mode,
      },
      prefill: {
        name: user.name,
        email: user.email,
        contact: user.phone || "9876543210",
      },
    });
  } catch (err) {
    console.error("Create order error:", err);
    return NextResponse.json(
      { error: "Unable to initiate payment order." },
      { status: 500 }
    );
  }
}
