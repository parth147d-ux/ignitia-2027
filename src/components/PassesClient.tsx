"use client";

import { Check, QrCode, ShieldCheck, Sparkles, Zap } from "lucide-react";
import type { PassTierDTO } from "@/types/ignitia";
import { useIgnitia } from "./IgnitiaProvider";
import { TiltCard } from "./TiltCard";

export function PassesClient({ passes }: { passes: PassTierDTO[] }) {
  const { addToCart } = useIgnitia();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
          <Sparkles className="h-3.5 w-3.5" />
          IGNITIA 2027 • Razorpay QR Ticketing
        </span>
        <h1 className="mt-3 text-4xl font-black text-white sm:text-5xl">
          Student Entry Passes
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-zinc-300">
          Unlock access across Navrang, Disha, Prayas, Swar &amp; Sangeet, and
          all CS, AI, AIML, DS &amp; BBA department arenas.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {passes.map((pass) => (
          <TiltCard key={pass.id} className="h-full rounded-3xl">
            <div
              className={`relative flex h-full flex-col justify-between rounded-3xl border p-6 ${
                pass.isPopular
                  ? "border-amber-400/70 bg-gradient-to-b from-amber-500/15 to-[#0b0d14] shadow-2xl shadow-amber-500/15"
                  : "border-zinc-800 bg-[#0b0d14]/95"
              }`}
            >
              <div>
                <span
                  className="inline-block rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider"
                  style={{
                    backgroundColor: `${pass.accentColor}20`,
                    color: pass.accentColor,
                  }}
                >
                  {pass.badge}
                </span>
                <h2 className="mt-4 text-xl font-extrabold text-white">
                  {pass.name}
                </h2>
                <p className="mt-1 text-xs text-zinc-400">{pass.tagline}</p>

                <div className="mt-5 flex items-baseline gap-2.5">
                  <span className="text-4xl font-black text-white">
                    ₹{pass.priceInr}
                  </span>
                  <span className="text-sm text-zinc-500 line-through">
                    ₹{pass.originalPriceInr}
                  </span>
                </div>

                <ul className="mt-6 space-y-2.5">
                  {pass.perks.map((perk, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs leading-relaxed text-zinc-300"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() =>
                  addToCart({
                    key: `PASS:${pass.id}`,
                    itemType: "PASS",
                    id: pass.id,
                    title: pass.name,
                    subtitle: pass.tagline,
                    unitPriceInr: pass.priceInr,
                    quantity: 1,
                  })
                }
                className={`mt-7 w-full rounded-xl py-3 text-xs font-extrabold transition ${
                  pass.isPopular
                    ? "bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 hover:brightness-110"
                    : "bg-zinc-800 text-white hover:bg-amber-400 hover:text-slate-950"
                }`}
              >
                Add Pass to Cart • ₹{pass.priceInr}
              </button>
            </div>
          </TiltCard>
        ))}
      </div>

      <div className="mt-14 grid gap-5 md:grid-cols-3">
        {[
          {
            icon: ShieldCheck,
            title: "Server-Verified Razorpay Checkout",
            desc: "Order totals are always computed from database prices and verified with HMAC-SHA256 signatures before issuing passes.",
          },
          {
            icon: QrCode,
            title: "Instant SVG QR Gate Passes",
            desc: "As soon as payment succeeds, your unique TCK-IGN27 code and scannable QR pass appear in My Passes.",
          },
          {
            icon: Zap,
            title: "Roll No. Linked Tickets",
            desc: "Every pass is bound directly to your PSIT Roll No. and User ID for instant gate check-in.",
          },
        ].map((box) => (
          <div
            key={box.title}
            className="rounded-2xl border border-zinc-800 bg-[#0b0d14]/90 p-5"
          >
            <box.icon className="h-6 w-6 text-amber-400" />
            <h3 className="mt-3 text-sm font-bold text-white">{box.title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              {box.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
