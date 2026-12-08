import Link from "next/link";
import { Crown } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-800/80 bg-[#050811]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-rose-600">
              <Crown className="h-4 w-4 text-slate-950" />
            </div>
            <span className="text-base font-black tracking-wide text-white">
              IGNITIA <span className="text-gold-gradient">2027</span> — PSIT Kanpur
            </span>
          </div>
          <p className="mt-3 max-w-md text-xs leading-relaxed text-zinc-400">
            PSIT Kanpur Annual Fest — Navrang, Disha, Prayas, Swar &amp;
            Sangeet, PromptCraft, and CS, AI, AIML, DS &amp; BBA clubs.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Campus Hub
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-zinc-400">
            <li>
              <Link href="/clubs" className="hover:text-amber-300">
                Clubs (Navrang, Disha, Prayas)
              </Link>
            </li>
            <li>
              <Link href="/events" className="hover:text-amber-300">
                Events &amp; Competitions
              </Link>
            </li>
            <li>
              <Link href="/leaderboard" className="hover:text-amber-300">
                Club Standings
              </Link>
            </li>
            <li>
              <Link href="/schedule" className="hover:text-amber-300">
                3-Day Timeline
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Departments &amp; Portals
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-zinc-400">
            <li>
              <Link href="/leaderboard" className="hover:text-amber-300">
                Club Standings
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="hover:text-amber-300">
                My Event Tickets
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-amber-300">
                Organizer Check-In Console
              </Link>
            </li>
            <li className="text-zinc-500">
              CS • AI • AIML • DS • BBA • PSIT Kanpur
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
