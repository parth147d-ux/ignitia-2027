"use client";

import { useEffect, useState } from "react";

export function IntroSplash() {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    try {
      const seen = sessionStorage.getItem("ignitia27_intro_seen");
      if (!seen) {
        setVisible(true);
        const t1 = setTimeout(() => setLeaving(true), 1250);
        const t2 = setTimeout(() => {
          setVisible(false);
          sessionStorage.setItem("ignitia27_intro_seen", "1");
        }, 1750);
        return () => {
          clearTimeout(t1);
          clearTimeout(t2);
        };
      }
    } catch {
      // ignore sessionStorage error
    }
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#040509] transition-all duration-500 ${
        leaving ? "-translate-y-full opacity-0" : "translate-y-0 opacity-100"
      }`}
    >
      <div className="relative flex flex-col items-center text-center">
        <span className="mb-3 text-[11px] font-semibold uppercase tracking-[0.45em] text-amber-300/80">
          PSIT Kanpur Presents
        </span>
        <h1 className="text-5xl font-black tracking-[0.18em] text-white sm:text-7xl">
          IGNITIA <span className="text-gold-gradient">2027</span>
        </h1>
        <div className="mt-5 h-[2px] w-48 overflow-hidden rounded-full bg-zinc-800">
          <div className="h-full w-full origin-left animate-[marqueeLoop_1.2s_ease-out_forwards] bg-gradient-to-r from-amber-400 via-yellow-200 to-rose-500" />
        </div>
        <button
          onClick={() => {
            setLeaving(true);
            setTimeout(() => {
              setVisible(false);
              try {
                sessionStorage.setItem("ignitia27_intro_seen", "1");
              } catch {
                // ignore
              }
            }, 300);
          }}
          className="mt-8 text-[11px] uppercase tracking-widest text-zinc-500 hover:text-amber-300"
        >
          Enter Portal →
        </button>
      </div>
    </div>
  );
}
