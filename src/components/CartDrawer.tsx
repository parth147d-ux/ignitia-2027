"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ShoppingBag,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useIgnitia } from "./IgnitiaProvider";
import {
  PendingCheckoutOrder,
  RazorpayCheckoutModal,
} from "./RazorpayCheckoutModal";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

async function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (window.Razorpay) return true;
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CartDrawer() {
  const router = useRouter();
  const {
    user,
    cart,
    removeFromCart,
    clearCart,
    isCartOpen,
    setIsCartOpen,
    setIsAuthOpen,
    refreshAuth,
    showToast,
  } = useIgnitia();

  const [checkingOut, setCheckingOut] = useState(false);
  const [pendingSandboxOrder, setPendingSandboxOrder] =
    useState<PendingCheckoutOrder | null>(null);

  const totalAmount = cart.reduce(
    (sum, item) => sum + item.unitPriceInr * item.quantity,
    0
  );

  async function handleCheckout() {
    if (!user) {
      setIsCartOpen(false);
      setIsAuthOpen(true);
      showToast("Please sign in to complete your registration.", "info");
      return;
    }
    if (cart.length === 0) return;

    setCheckingOut(true);
    try {
      const res = await fetch("/api/payments/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((c) => ({
            itemType: c.itemType,
            id: c.id,
            quantity: c.quantity,
            teamName: c.teamName,
            teamMembers: c.teamMembers,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Checkout failed", "error");
        return;
      }

      if (data.freeOrder) {
        clearCart();
        setIsCartOpen(false);
        await refreshAuth();
        showToast("Free registration confirmed! QR Pass ready.", "success");
        router.push("/dashboard");
        return;
      }

      const orderPayload = data as PendingCheckoutOrder;

      if (orderPayload.razorpay.mode === "RAZORPAY") {
        const loaded = await loadRazorpayScript();
        if (loaded && window.Razorpay) {
          const rzp = new window.Razorpay({
            key: orderPayload.razorpay.keyId,
            amount: orderPayload.razorpay.amount,
            currency: orderPayload.razorpay.currency,
            name: "IGNITIA 2027 — PSIT Kanpur",
            description: `Order ${orderPayload.orderCode}`,
            order_id: orderPayload.razorpay.orderId,
            prefill: orderPayload.prefill,
            theme: { color: "#0ea5e9" },
            handler: async (response: {
              razorpay_order_id: string;
              razorpay_payment_id: string;
              razorpay_signature: string;
            }) => {
              const verifyRes = await fetch("/api/payments/razorpay/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  orderId: orderPayload.orderId,
                  ...response,
                }),
              });
              if (verifyRes.ok) {
                clearCart();
                setIsCartOpen(false);
                await refreshAuth();
                showToast("Payment verified! QR Passes minted.", "success");
                router.push("/dashboard");
              } else {
                showToast("Payment verification failed.", "error");
              }
            },
          });
          rzp.open();
          return;
        }
      }

      // Open built-in Razorpay Sandbox Simulator
      setPendingSandboxOrder(orderPayload);
    } catch {
      showToast("Unable to start checkout.", "error");
    } finally {
      setCheckingOut(false);
    }
  }

  return (
    <>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-[#080d1e] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-sky-400" />
                <h2 className="text-base font-bold text-white">
                  Your Fest Cart ({cart.length})
                </h2>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {cart.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center text-center">
                  <Sparkles className="mb-3 h-10 w-10 text-slate-600" />
                  <p className="text-sm font-medium text-slate-300">
                    Your fest cart is empty
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Add any event to register and get your QR entry ticket.
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.key}
                    className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="inline-block rounded-md bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                          {item.itemType}
                        </span>
                        <h3 className="mt-1 text-sm font-semibold text-white">
                          {item.title}
                        </h3>
                        <p className="text-xs text-slate-400">
                          {item.subtitle}
                        </p>
                        {item.teamName && (
                          <div className="mt-2 flex items-center gap-1.5 text-xs text-fuchsia-300">
                            <Users className="h-3.5 w-3.5" />
                            <span>Team: {item.teamName}</span>
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-white">
                          {item.unitPriceInr === 0
                            ? "FREE"
                            : `₹${item.unitPriceInr * item.quantity}`}
                        </p>
                        <button
                          onClick={() => removeFromCart(item.key)}
                          className="mt-2 inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-slate-800 bg-slate-950/70 p-5">
                <div className="mb-4 flex items-center justify-between text-sm">
                  <span className="text-slate-400">Total Payable</span>
                  <span className="text-xl font-extrabold text-white">
                    {totalAmount === 0 ? "FREE" : `₹${totalAmount}`}
                  </span>
                </div>
                <button
                  onClick={handleCheckout}
                  disabled={checkingOut}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 disabled:opacity-50"
                >
                  {checkingOut
                    ? "Preparing Order..."
                    : totalAmount === 0
                    ? "Confirm Free Registration"
                    : `Pay ₹${totalAmount} (Dummy Gateway)`}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <RazorpayCheckoutModal
        order={pendingSandboxOrder}
        onClose={() => setPendingSandboxOrder(null)}
        onSuccess={async () => {
          setPendingSandboxOrder(null);
          clearCart();
          setIsCartOpen(false);
          await refreshAuth();
          showToast(
            "Payment verified. Your QR Tickets are ready.",
            "success"
          );
          router.push("/dashboard");
        }}
        onError={(msg) => {
          setPendingSandboxOrder(null);
          showToast(msg, "error");
        }}
      />
    </>
  );
}
