"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { CheckCircle2, Info, XCircle } from "lucide-react";
import type { CartItem, EventDTO, UserDTO } from "@/types/ignitia";
import { AuthModal } from "./AuthModal";
import { CartDrawer } from "./CartDrawer";
import { EventDetailModal } from "./EventDetailModal";

interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

interface IgnitiaContextValue {
  user: UserDTO | null;
  followedClubIds: string[];
  bookmarkedEventIds: string[];
  ticketCount: number;
  refreshAuth: () => Promise<void>;
  logout: () => Promise<void>;
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isAuthOpen: boolean;
  setIsAuthOpen: (open: boolean) => void;
  selectedEvent: EventDTO | null;
  setSelectedEvent: (ev: EventDTO | null) => void;
  toggleFollowClub: (slug: string) => Promise<boolean>;
  toggleBookmarkEvent: (slug: string) => Promise<boolean>;
  showToast: (message: string, type?: "success" | "error" | "info") => void;
}

const IgnitiaContext = createContext<IgnitiaContextValue | null>(null);
const CART_STORAGE_KEY = "ignitia_cart_v1";

export function IgnitiaProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserDTO | null>(null);
  const [followedClubIds, setFollowedClubIds] = useState<string[]>([]);
  const [bookmarkedEventIds, setBookmarkedEventIds] = useState<string[]>([]);
  const [ticketCount, setTicketCount] = useState(0);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EventDTO | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback(
    (message: string, type: "success" | "error" | "info" = "info") => {
      const id = Math.random().toString(36).slice(2, 8);
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setUser(data.user || null);
      setFollowedClubIds(data.followedClubIds || []);
      setBookmarkedEventIds(data.bookmarkedEventIds || []);
      setTicketCount(data.ticketCount || 0);
    } catch {
      // ignore initial offline error
    }
  }, []);

  useEffect(() => {
    refreshAuth();
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) setCart(JSON.parse(saved));
    } catch {
      // ignore storage error
    }
  }, [refreshAuth]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage error
    }
  }, [cart]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setFollowedClubIds([]);
    setBookmarkedEventIds([]);
    setTicketCount(0);
    showToast("Signed out successfully.", "info");
  }

  function addToCart(item: CartItem) {
    setCart((prev) => {
      const exists = prev.find((c) => c.key === item.key);
      if (exists) {
        return prev.map((c) => (c.key === item.key ? item : c));
      }
      return [...prev, item];
    });
    showToast(`Added "${item.title}" to cart.`, "success");
    setIsCartOpen(true);
  }

  function removeFromCart(key: string) {
    setCart((prev) => prev.filter((c) => c.key !== key));
  }

  function clearCart() {
    setCart([]);
  }

  async function toggleFollowClub(slug: string): Promise<boolean> {
    if (!user) {
      setIsAuthOpen(true);
      showToast("Sign in to follow clubs and get updates.", "info");
      return false;
    }
    const res = await fetch(`/api/clubs/${slug}/follow`, { method: "POST" });
    if (!res.ok) return false;
    const data = await res.json();
    await refreshAuth();
    showToast(
      data.following ? "Club followed!" : "Unfollowed club.",
      data.following ? "success" : "info"
    );
    return data.following;
  }

  async function toggleBookmarkEvent(slug: string): Promise<boolean> {
    if (!user) {
      setIsAuthOpen(true);
      showToast("Sign in to bookmark events to your schedule.", "info");
      return false;
    }
    const res = await fetch(`/api/events/${slug}/bookmark`, { method: "POST" });
    if (!res.ok) return false;
    const data = await res.json();
    await refreshAuth();
    showToast(
      data.bookmarked
        ? "Saved to My Schedule!"
        : "Removed from My Schedule.",
      data.bookmarked ? "success" : "info"
    );
    return data.bookmarked;
  }

  return (
    <IgnitiaContext.Provider
      value={{
        user,
        followedClubIds,
        bookmarkedEventIds,
        ticketCount,
        refreshAuth,
        logout,
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        isAuthOpen,
        setIsAuthOpen,
        selectedEvent,
        setSelectedEvent,
        toggleFollowClub,
        toggleBookmarkEvent,
        showToast,
      }}
    >
      {children}
      <AuthModal />
      <CartDrawer />
      <EventDetailModal />

      {/* Toast Stack */}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[70] flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium shadow-2xl backdrop-blur-md ${
              t.type === "success"
                ? "border-emerald-500/40 bg-emerald-950/90 text-emerald-200"
                : t.type === "error"
                ? "border-rose-500/40 bg-rose-950/90 text-rose-200"
                : "border-sky-500/40 bg-slate-900/95 text-sky-200"
            }`}
          >
            {t.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            ) : t.type === "error" ? (
              <XCircle className="h-4 w-4 text-rose-400" />
            ) : (
              <Info className="h-4 w-4 text-sky-400" />
            )}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </IgnitiaContext.Provider>
  );
}

export function useIgnitia() {
  const ctx = useContext(IgnitiaContext);
  if (!ctx) {
    throw new Error("useIgnitia must be used inside IgnitiaProvider");
  }
  return ctx;
}
