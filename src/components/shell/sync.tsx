"use client";

import { useEffect, useRef } from "react";
import { create } from "zustand";
import { snapshot, useStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { mergeStates } from "@/lib/merge";
import { LearnerStateSchema } from "@/lib/schema";
import { levelInfo, totalXp } from "@/lib/engine/core";
import type { LearnerState } from "@/lib/types";

export type SyncStatus = "guest" | "signed-in" | "syncing" | "synced" | "error" | "offline";

export const useSync = create<{ status: SyncStatus; email: string | null; lastSync: string | null; set: (p: Partial<{ status: SyncStatus; email: string | null; lastSync: string | null }>) => void }>((set) => ({
  status: "guest",
  email: null,
  lastSync: null,
  set: (p) => set(p),
}));

/** Pull-merge-push sync for signed-in users. Guest progress stays in IndexedDB only. */
export function CloudSync() {
  const hydrated = useStore((s) => s.hydrated);
  const userId = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const sb = supabase();
    if (!sb || !hydrated) return;

    async function pullMerge(uid: string) {
      useSync.getState().set({ status: "syncing" });
      const { data, error } = await sb!.from("learner_state").select("state, updated_at").eq("user_id", uid).maybeSingle();
      if (error) return useSync.getState().set({ status: "error" });
      const local = snapshot(useStore.getState());
      const parsed = data ? LearnerStateSchema.safeParse(data.state) : null;
      const merged = parsed?.success ? mergeStates(local, parsed.data as LearnerState) : local;
      useStore.getState().replaceState(merged);
      await push(uid);
    }

    async function push(uid: string) {
      const s = snapshot(useStore.getState());
      useSync.getState().set({ status: "syncing" });
      const { error } = await sb!.from("learner_state").upsert({ user_id: uid, state: s, updated_at: new Date().toISOString() });
      if (!error && s.profile.leaderboardOptIn) {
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
      if (uid && uid !== userId.current) {
        userId.current = uid;
        void pullMerge(uid);
      }
      if (!uid) userId.current = null;
    });

    const unsub = useStore.subscribe((s, prev) => {
      if (!userId.current || s.updatedAt === prev.updatedAt) return;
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
