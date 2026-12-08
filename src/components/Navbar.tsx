"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Crown,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  Ticket,
  User,
  X,
} from "lucide-react";
import { useIgnitia } from "./IgnitiaProvider";
import { CommandSearchModal } from "./CommandSearchModal";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/clubs", label: "Clubs" },
  { href: "/events", label: "Events" },
  { href: "/schedule", label: "Schedule" },
  { href: "/leaderboard", label: "Standings" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, cart, ticketCount, setIsCartOpen, setIsAuthOpen, logout } =
    useIgnitia();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060a14]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="group flex shrink-0 items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/40 bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg shadow-amber-500/15 transition group-hover:scale-105">
              <Crown className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="text-base font-black tracking-wider text-white">
                IGNITIA <span className="text-gold-gradient">2027</span>
              </span>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-400">
                PSIT KANPUR
              </p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                    active
                      ? "border border-amber-400/30 bg-amber-500/10 text-amber-300"
                      : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            {user && (
              <Link
                href="/dashboard"
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                  pathname.startsWith("/dashboard")
                    ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                    : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                }`}
              >
                <Ticket className="h-4 w-4" />
                My Tickets
                {ticketCount > 0 && (
                  <span className="rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                    {ticketCount}
                  </span>
                )}
              </Link>
            )}
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                  pathname.startsWith("/admin")
                    ? "bg-rose-500/15 text-rose-300"
                    : "text-rose-300/80 hover:bg-rose-500/10 hover:text-rose-200"
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                Admin
              </Link>
            )}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs text-slate-300 transition hover:border-amber-400/50 hover:text-white"
              title="Search events, clubs & departments (Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5 text-amber-400" />
              <span className="hidden md:inline">Search</span>
              <kbd className="hidden rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 xl:inline">
                Ctrl K
              </kbd>
            </button>

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-amber-400/50 hover:text-white"
            >
              <ShoppingBag className="h-4 w-4 text-amber-400" />
              <span className="hidden sm:inline">Cart</span>
              {cart.length > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 text-[11px] font-bold text-slate-950">
                  {cart.length}
                </span>
              )}
            </button>

            {user ? (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  href="/dashboard"
                  className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-slate-900/90 px-3 py-2 text-xs font-semibold text-white hover:border-amber-400"
                >
                  <User className="h-3.5 w-3.5 text-amber-400" />
                  <span className="font-mono text-amber-200">
                    {user.rollNumber}
                  </span>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                    {user.department}
                  </span>
                </Link>
                <button
                  onClick={logout}
                  title="Sign out"
                  className="rounded-xl border border-slate-800 bg-slate-900/70 p-2 text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsAuthOpen(true)}
                className="rounded-xl bg-[#d96b00] px-4 py-2 text-xs font-bold text-white shadow-lg transition hover:bg-[#e5770c]"
              >
                Sign in
              </button>
            )}

            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded-xl border border-slate-800 p-2 text-slate-300 lg:hidden"
              aria-label="Toggle menu"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-800 bg-[#080d1a] px-4 py-4 lg:hidden">
            <div className="flex flex-col gap-1.5">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800"
                >
                  {link.label}
                </Link>
              ))}
              {user && (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-amber-300 hover:bg-slate-800"
                >
                  My Tickets &amp; QR ({ticketCount})
                </Link>
              )}
              {user?.role === "ADMIN" && (
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-rose-300 hover:bg-slate-800"
                >
                  Admin Console
                </Link>
              )}
              {user && (
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="mt-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-left text-xs font-semibold text-rose-300"
                >
                  Sign Out ({user.rollNumber})
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <CommandSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
      />
    </>
  );
}
