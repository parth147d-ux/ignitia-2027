"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";

export interface PendingCheckoutOrder {
  orderId: string;
  orderCode: string;
  amountInr: number;
  razorpay: {
    orderId: string;
    amount: number;
    currency: string;
    keyId: string;
    mode: "RAZORPAY" | "SANDBOX";
  };
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
}

export function RazorpayCheckoutModal({
  order,
  onClose,
  onSuccess,
  onError,
}: {
  order: PendingCheckoutOrder | null;
  onClose: () => void;
  onSuccess: () => void;
  onError: (msg: string) => void;
}) {
  const [method, setMethod] = useState<"UPI" | "CARD" | "NETBANKING">("UPI");
  const [upiId, setUpiId] = useState("2410663@okaxis");
  const [cardNumber, setCardNumber] = useState("4111 1111 1111 1111");
  const [bankName, setBankName] = useState("SBI Test Sandbox");
  const [processing, setProcessing] = useState(false);

  if (!order) return null;

  async function handleDummyPay(simulateFail = false) {
    if (!order) return;
    setProcessing(true);
    try {
      if (simulateFail) {
        const failRes = await fetch("/api/payments/razorpay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: order.orderId,
            razorpay_order_id: order.razorpay.orderId,
            razorpay_payment_id: "pay_demo_declined",
            razorpay_signature: "invalid_signature_simulated_decline",
          }),
        });
        const failData = await failRes.json();
        onError(
          failData.error || "Simulated payment declined by Dummy Gateway."
        );
        return;
      }

      const authRes = await fetch("/api/payments/razorpay/sandbox-authorize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.orderId,
          razorpayOrderId: order.razorpay.orderId,
          method,
        }),
      });
      const authData = await authRes.json();
      if (!authRes.ok) {
        onError(authData.error || "Payment authorization failed.");
        return;
      }

      const verifyRes = await fetch("/api/payments/razorpay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.orderId,
          razorpay_order_id: authData.razorpay_order_id,
          razorpay_payment_id: authData.razorpay_payment_id,
          razorpay_signature: authData.razorpay_signature,
        }),
      });
      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) {
        onError(verifyData.error || "Signature verification failed.");
        return;
      }

      onSuccess();
    } catch {
      onError("Network error completing payment.");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-700 bg-[#0b132b] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between bg-gradient-to-r from-[#072654] to-[#0b3b82] px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 font-black text-slate-950">
              IG
            </div>
            <div>
              <p className="text-sm font-bold">IGNITIA 2027 — PSIT Kanpur</p>
              <p className="text-xs text-sky-200/80">
                Dummy Payment Gateway • {order.orderCode}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-lg font-extrabold">₹{order.amountInr}</p>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-5">
          <div className="mb-4 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
            <strong>Dummy Payment Mode:</strong> No real money is charged.
            Authorizes a simulated payment and verifies its HMAC-SHA256
            signature on the backend before issuing your QR ticket.
          </div>

          <div className="mb-4 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setMethod("UPI")}
              className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-xs font-medium transition ${
                method === "UPI"
                  ? "border-amber-400 bg-amber-500/15 text-amber-300"
                  : "border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white"
              }`}
            >
              <Smartphone className="h-4 w-4" />
              UPI / QR
            </button>
            <button
              type="button"
              onClick={() => setMethod("CARD")}
              className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-xs font-medium transition ${
                method === "CARD"
                  ? "border-amber-400 bg-amber-500/15 text-amber-300"
                  : "border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white"
              }`}
            >
              <CreditCard className="h-4 w-4" />
              Card
            </button>
            <button
              type="button"
              onClick={() => setMethod("NETBANKING")}
              className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-xs font-medium transition ${
                method === "NETBANKING"
                  ? "border-amber-400 bg-amber-500/15 text-amber-300"
                  : "border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white"
              }`}
            >
              <Building2 className="h-4 w-4" />
              NetBanking
            </button>
          </div>

          {method === "UPI" && (
            <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
              <label className="block text-xs font-medium text-slate-300">
                Test UPI ID
              </label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
          )}

          {method === "CARD" && (
            <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-xs">
              <label className="block text-xs font-medium text-slate-300">
                Test Card Number
              </label>
              <input
                type="text"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white focus:border-amber-400 focus:outline-none"
              />
              <div className="flex justify-between text-slate-400">
                <span>Exp: 12/29</span>
                <span>CVV: 123</span>
              </div>
            </div>
          )}

          {method === "NETBANKING" && (
            <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-xs">
              <label className="block font-medium text-slate-300">
                Select Test Bank
              </label>
              <select
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              >
                <option value="SBI Test Sandbox">SBI Test Sandbox</option>
                <option value="HDFC Test Sandbox">HDFC Test Sandbox</option>
                <option value="ICICI Test Sandbox">ICICI Test Sandbox</option>
              </select>
            </div>
          )}

          <div className="mt-5 flex gap-2.5">
            <button
              type="button"
              disabled={processing}
              onClick={() => handleDummyPay(false)}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110 disabled:opacity-50"
            >
              {processing ? (
                "Verifying..."
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Approve ₹{order.amountInr}
                </>
              )}
            </button>

            <button
              type="button"
              disabled={processing}
              onClick={() => handleDummyPay(true)}
              title="Test failed payment state"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-3 text-xs font-bold text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-50"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Fail
            </button>
          </div>

          <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <Lock className="h-3 w-3" />
            <span>Dummy Gateway • HMAC-SHA256 Verified</span>
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          </div>
        </div>
      </div>
    </div>
  );
}
