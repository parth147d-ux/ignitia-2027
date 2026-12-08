"use client";

import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Lock, X } from "lucide-react";
import { useIgnitia } from "./IgnitiaProvider";

export function AuthModal() {
  const { isAuthOpen, setIsAuthOpen, refreshAuth, showToast } = useIgnitia();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showResetHelp, setShowResetHelp] = useState(false);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  if (!isAuthOpen) return null;

  async function submitLogin(idVal: string, pwdVal: string) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: idVal,
          password: pwdVal,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
        return;
      }
      await refreshAuth();
      setIsAuthOpen(false);
      showToast(
        `Signed in as ${data.user.name} (${data.user.rollNumber} • ${data.user.department})`,
        "success"
      );
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    submitLogin(identifier, password);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#040711]/85 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-700/80 bg-gradient-to-b from-[#0f2442] via-[#0c1a30] to-[#08101f] p-6 shadow-2xl">
        <button
          onClick={() => setIsAuthOpen(false)}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-300/80 hover:bg-white/10 hover:text-white"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        {/* PSIT Kanpur Header matching ERP layout */}
        <div className="mb-6 flex items-start justify-between pr-8">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="grid h-7 w-7 rotate-45 grid-cols-2 gap-0.5 rounded-sm bg-gradient-to-br from-orange-400 to-amber-600 p-1 shadow">
                <div className="bg-amber-200/40" />
                <div className="bg-orange-600/40" />
                <div className="bg-orange-700/40" />
                <div className="bg-amber-300/40" />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-white">
                PSIT <span className="font-normal text-slate-200">Kanpur</span>
              </span>
            </div>
            <p className="mt-1 text-xs font-medium text-slate-300">
              Pranveer Singh Institute of Technology • IGNITIA 2027
            </p>
          </div>

          <Lock className="h-9 w-9 shrink-0 text-slate-300/80" />
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-rose-300/40 bg-rose-100 px-3.5 py-2.5 text-xs font-medium text-rose-900">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <input
            type="text"
            required
            placeholder="User ID / Roll Number"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className="w-full rounded-md border border-slate-300/30 bg-white px-4 py-3 text-sm font-medium text-slate-900 placeholder-slate-500 shadow-inner focus:border-amber-500 focus:outline-none"
          />

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              required
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-slate-300/30 bg-white px-4 py-3 pr-11 text-sm font-medium text-slate-900 placeholder-slate-500 shadow-inner focus:border-amber-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-[#d96b00] py-3 text-sm font-bold text-white shadow-lg transition hover:bg-[#e5770c] disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="mt-4 space-y-2">
          <button
            type="button"
            onClick={() => setShowResetHelp((v) => !v)}
            className="flex w-full items-center justify-between rounded-md bg-[#1c4b78] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#22598d]"
          >
            <span>Forgot / Change Password</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          {showResetHelp && (
            <div className="rounded-md bg-[#fce8e6] px-3.5 py-2.5 text-xs text-slate-800">
              Use your PSIT ERP User ID (e.g.{" "}
              <code className="font-bold">24101641540127</code>) or Roll Number (
              <code className="font-bold">2410663</code>). Contact the Student
              Cell for ERP password resets.
            </div>
          )}
        </div>

        {/* Discreet demo credentials bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11px] text-slate-300">
          <span>Quick Test:</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setIdentifier("2410663");
                setPassword("Ignitia@2027");
                submitLogin("2410663", "Ignitia@2027");
              }}
              className="rounded bg-white/10 px-2.5 py-1 font-mono text-[11px] text-amber-300 hover:bg-white/20"
            >
              2410663 (CS)
            </button>
            <button
              type="button"
              onClick={() => {
                setIdentifier("24101641540127");
                setPassword("Ignitia@2027");
                submitLogin("24101641540127", "Ignitia@2027");
              }}
              className="rounded bg-white/10 px-2.5 py-1 font-mono text-[11px] text-sky-300 hover:bg-white/20"
            >
              24101641540127
            </button>
            <button
              type="button"
              onClick={() => {
                setIdentifier("ADMIN01");
                setPassword("Admin@2027");
                submitLogin("ADMIN01", "Admin@2027");
              }}
              className="rounded bg-white/10 px-2.5 py-1 font-mono text-[11px] text-rose-300 hover:bg-white/20"
            >
              Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
