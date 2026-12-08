import crypto from "node:crypto";

export interface RazorpayOrderResult {
  id: string;
  amount: number; // in paise
  currency: string;
  receipt: string;
  mode: "RAZORPAY" | "SANDBOX";
  keyId: string;
}

export function isRazorpayLiveConfigured(): boolean {
  return Boolean(
    process.env.RAZORPAY_KEY_ID &&
      process.env.RAZORPAY_KEY_SECRET &&
      process.env.RAZORPAY_KEY_ID.trim().length > 0 &&
      process.env.RAZORPAY_KEY_SECRET.trim().length > 0
  );
}

function getSandboxSecret(): string {
  return process.env.SESSION_SECRET || "ignitia-sandbox-razorpay-secret";
}

export async function createGatewayOrder(params: {
  amountInr: number;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<RazorpayOrderResult> {
  const amountPaise = Math.max(100, Math.round(params.amountInr * 100));

  if (isRazorpayLiveConfigured()) {
    const keyId = process.env.RAZORPAY_KEY_ID!.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET!.trim();
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: params.receipt,
        notes: params.notes ?? {},
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Razorpay order API failed (${res.status}): ${errText}`);
    }

    const data = (await res.json()) as {
      id: string;
      amount: number;
      currency: string;
      receipt: string;
    };

    return {
      id: data.id,
      amount: data.amount,
      currency: data.currency,
      receipt: data.receipt,
      mode: "RAZORPAY",
      keyId,
    };
  }

  // Fallback interactive Razorpay Sandbox Mode
  const sandboxId = `order_sandbox_${crypto.randomBytes(6).toString("hex")}`;
  return {
    id: sandboxId,
    amount: amountPaise,
    currency: "INR",
    receipt: params.receipt,
    mode: "SANDBOX",
    keyId: "rzp_test_sandbox_ignitia",
  };
}

export function signSandboxPayment(orderId: string, paymentId: string): string {
  return crypto
    .createHmac("sha256", getSandboxSecret())
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
}

export function verifyGatewaySignature(params: {
  mode: "RAZORPAY" | "SANDBOX";
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const secret =
    params.mode === "RAZORPAY" && process.env.RAZORPAY_KEY_SECRET
      ? process.env.RAZORPAY_KEY_SECRET.trim()
      : getSandboxSecret();

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest("hex");

  const sigBuf = Buffer.from(params.signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}
