import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { can, type Feature, type Tier } from "./plans";

/**
 * Client view of the user's plan, fetched from /api/me/tier and cached (localStorage) so paid
 * features keep working offline. This only drives UI gates: every paid capability is also
 * enforced on the server (API routes and Row Level Security).
 * The server-side counterpart is getTier() in src/lib/server/entitlements.ts.
 */
export interface PlanInfo {
  tier: Tier;
  source: "subscription" | "pass" | null;
  status: string | null;
  periodEnd: string | null;
  cancelAtPeriodEnd: boolean;
}

interface TierState {
  tier: Tier;
  signedIn: boolean;
  email: string | null;
  plan: PlanInfo | null;
  ai: { used: number; limit: number };
  loaded: boolean;
  refresh: () => Promise<Tier>;
  reset: () => void;
}

export const useTierStore = create<TierState>()(
  persist(
    (set, get) => ({
      tier: "free",
      signedIn: false,
      email: null,
      plan: null,
      ai: { used: 0, limit: 0 },
      loaded: false,
      refresh: async () => {
        try {
          const r = await fetch("/api/me/tier", { cache: "no-store" });
          if (!r.ok) throw new Error(String(r.status));
          const d = await r.json();
          set({ tier: d.tier ?? "free", signedIn: !!d.signedIn, email: d.email ?? null, plan: d.plan ?? null, ai: d.ai ?? { used: 0, limit: 0 }, loaded: true });
          return (d.tier ?? "free") as Tier;
        } catch {
          set({ loaded: true }); // offline: keep the cached tier
          return get().tier;
        }
      },
      reset: () => set({ tier: "free", signedIn: false, email: null, plan: null, ai: { used: 0, limit: 0 }, loaded: true }),
    }),
    {
      name: "meridian.tier.v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ tier: s.tier, signedIn: s.signedIn, email: s.email, plan: s.plan }),
    },
  ),
);

export const useTier = () => useTierStore((s) => s.tier);
export const useCan = (f: Feature) => useTierStore((s) => can(s.tier, f));
