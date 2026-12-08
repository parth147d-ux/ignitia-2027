import crypto from "node:crypto";
import QRCode from "qrcode";
import { prisma } from "./prisma";

export function generateCode(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function generateQrSvg(payload: string): Promise<string> {
  return QRCode.toString(payload, {
    type: "svg",
    margin: 1,
    width: 180,
    color: {
      dark: "#0f172a",
      light: "#ffffff",
    },
  });
}

export async function finalizePaidOrder(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}) {
  const existingOrder = await prisma.order.findUnique({
    where: { id: params.orderId },
    include: {
      user: true,
      items: {
        include: {
          event: true,
          passTier: true,
        },
      },
      tickets: true,
    },
  });

  if (!existingOrder) {
    throw new Error("Order not found");
  }

  if (existingOrder.status === "PAID") {
    return existingOrder;
  }

  return prisma.$transaction(async (tx) => {
    const updatedOrder = await tx.order.update({
      where: { id: existingOrder.id },
      data: {
        status: "PAID",
        razorpayPaymentId: params.paymentId,
        razorpaySignature: params.signature,
        paidAt: new Date(),
      },
    });

    for (const item of existingOrder.items) {
      if (item.itemType === "EVENT" && item.event) {
        await tx.event.update({
          where: { id: item.event.id },
          data: {
            registeredCount: { increment: item.quantity },
          },
        });
      }

      for (let i = 0; i < item.quantity; i++) {
        const ticketCode = generateCode("TCK-IGN27");
        const scheduleText = item.event
          ? `Day ${item.event.day} • ${item.event.startTime} - ${item.event.endTime}`
          : "All 3 Days (IGNITIA 2027)";
        const venue = item.event ? item.event.venue : "PSIT Kanpur Main Campus";

        await tx.ticket.create({
          data: {
            ticketCode,
            userId: existingOrder.userId,
            orderId: updatedOrder.id,
            eventId: item.eventId,
            passTierId: item.passTierId,
            holderName: existingOrder.user.name,
            holderEmail: existingOrder.user.email,
            title: item.title,
            venue,
            scheduleText,
            teamName: item.teamName,
          },
        });
      }
    }

    return tx.order.findUniqueOrThrow({
      where: { id: updatedOrder.id },
      include: {
        items: true,
        tickets: true,
      },
    });
  });
}
