"use client";

import { useEffect, useRef } from "react";
import { create } from "zustand";
import { snapshot, useStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { mergeStates } from "@/lib/merge";
import { LearnerStateSchema } from "@/lib/schema";
import { levelInfo, totalXp } from "@/lib/engine/core";
import { useBank } from "@/lib/bank";
import { useTierStore } from "@/lib/entitlements";
import { can } from "@/lib/plans";
import type { LearnerState } from "@/lib/types";

export type SyncStatus = "guest" | "signed-in" | "syncing" | "synced" | "error" | "offline" | "free";

export const useSync = create<{ status: SyncStatus; email: string | null; lastSync: string | null; set: (p: Partial<{ status: SyncStatus; email: string | null; lastSync: string | null }>) => void }>((set) => ({
  status: "guest",
  email: null,
  lastSync: null,
  set: (p) => set(p),
}));

/**
 * Keeps plan, premium bank and cloud progress in step with the session.
 * - On every auth change: refresh the tier from the server.
 * - Paid tiers: load the premium question bank and pull-merge-push learner state.
 * - Free signed-in users keep progress on this device (cloud writes are also blocked by RLS).
 */
export function CloudSync() {
  const hydrated = useStore((s) => s.hydrated);
  const userId = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    void useBank.getState().hydrate();
  }, []);

  useEffect(() => {
    const sb = supabase();
    if (!hydrated) return;
    if (!sb) {
      useTierStore.getState().reset();
      return;
    }
    const paid = () => can(useTierStore.getState().tier, "sync");

    async function pullMerge(uid: string) {
      useSync.getState().set({ status: "syncing" });
      const { data, error } = await sb!.from("learner_state").select("state, updated_at").eq("user_id", uid).maybeSingle();
      if (error) return useSync.getState().set({ status: "error" });
      const local = snapshot(useStore.getState());
      const parsed = data ? LearnerStateSchema.safeParse(data.state) : null;
      const merged = parsed?.success ? mergeStates(local, parsed.data as unknown as LearnerState) : local;
      useStore.getState().replaceState(merged);
      await push(uid);
    }

    async function push(uid: string) {
      if (!paid()) return useSync.getState().set({ status: "free" });
      const s = snapshot(useStore.getState());
      useSync.getState().set({ status: "syncing" });
      const { error } = await sb!.from("learner_state").upsert({ user_id: uid, state: s, updated_at: new Date().toISOString() });
      if (!error && useTierStore.getState().tier === "elite" && s.profile.leaderboardOptIn) {
        const xp = totalXp(s);
        const weekAgo = Date.now() - 7 * 86400000;
        await sb!.from("public_profiles").upsert({
          user_id: uid,
          handle: s.profile.handle,
          level: levelInfo(xp).level,
          xp,
          weekly_xp: s.xp.filter((e) => new Date(e.at).getTime() > weekAgo).reduce((a, e) => a + e.amount, 0),
          updated_at: new Date().toISOString(),
        });
      } else if (!error && !s.profile.leaderboardOptIn) {
        await sb!.from("public_profiles").delete().eq("user_id", uid);
      }
      useSync.getState().set({ status: error ? "error" : "synced", lastSync: error ? useSync.getState().lastSync : new Date().toISOString() });
    }

    const { data: sub } = sb.auth.onAuthStateChange((_evt, session) => {
      const uid = session?.user?.id ?? null;
      useSync.getState().set({ email: session?.user?.email ?? null, status: uid ? "signed-in" : "guest" });
      // Defer work out of the auth callback (Supabase recommends not awaiting inside it).
      setTimeout(async () => {
        const tier = await useTierStore.getState().refresh();
        if (!uid) return;
        if (tier !== "free") void useBank.getState().fetchPremium();
        if (uid !== userId.current) {
          userId.current = uid;
          if (can(tier, "sync")) void pullMerge(uid);
          else useSync.getState().set({ status: "free" });
        }
      }, 0);
      if (!uid) userId.current = null;
    });

    const unsub = useStore.subscribe((s, prev) => {
      if (!userId.current || s.updatedAt === prev.updatedAt || !paid()) return;
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        if (!navigator.onLine) return useSync.getState().set({ status: "offline" });
        void push(userId.current!);
      }, 2500);
    });
    const online = () => userId.current && void push(userId.current);
    window.addEventListener("online", online);
    return () => {
      sub.subscription.unsubscribe();
      unsub();
      window.removeEventListener("online", online);
    };
  }, [hydrated]);
  return null;
}
