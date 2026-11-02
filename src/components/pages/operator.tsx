"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { snapshot, useStore } from "@/lib/store";
import { ACHIEVEMENTS, isUnlocked, UNLOCKS } from "@/lib/engine/analysis";
import { levelInfo, RANKS, totalXp, activeDays, streakInfo } from "@/lib/engine/core";
import { LearnerStateSchema, ProfileSchema } from "@/lib/schema";
import { cloudEnabled, supabase } from "@/lib/supabase";
import type { AvatarConfig, LearnerState } from "@/lib/types";
import { AVATAR_PARTS, Avatar } from "../avatar";
import { PlanPanel } from "../billing/plan-panel";
import { Hydrated } from "../gate";
import { Glyph, Insignia } from "../glyphs";
import { useSync } from "../shell/sync";
import { useTierStore } from "@/lib/entitlements";
import { cx, Label, Meter, PageHead, Panel } from "../ui";

export function OperatorView() {
  return (
    <Hydrated>
      <Inner />
    </Hydrated>
  );
}

function Inner() {
  const s = useStore();
  const update = useStore((x) => x.updateProfile);
  const xp = totalXp(s);
  const lv = levelInfo(xp);
  const st = streakInfo(activeDays(s.xp, s.attempts));
  const earned = Object.keys(s.achievements).length;

  return (
    <div>
      <PageHead index="12" kicker="Operator · Profile" title={<>{s.profile.handle}</>} aside={<Avatar config={s.profile.avatar} size={120} level={lv.level} />}>
        Level {lv.level} {lv.rank.name}. {lv.rank.note}. {xp.toLocaleString()} XP, {earned} of {ACHIEVEMENTS.length} insignia, best streak {st.best} days.
      </PageHead>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <AvatarEditor />
        <Panel className="p-5 md:p-6">
          <Label>Rank ladder</Label>
          <ol className="mt-4 space-y-3">
            {RANKS.map((r, i) => {
              const nextFrom = RANKS[i + 1]?.from ?? 99;
              const here = lv.level >= r.from && lv.level < nextFrom;
              return (
                <li key={r.name} className={cx("grid grid-cols-[60px_1fr] items-baseline gap-3", lv.level < r.from && "opacity-45")}>
                  <span className="t-num text-[12px] text-ink-3">LV {r.from}+</span>
                  <span>
                    <span className={cx("text-[16px]", here && "text-amber")}>{r.name}</span>
                    <span className="block text-[13px] text-ink-3">{r.note}</span>
                  </span>
                </li>
              );
            })}
          </ol>
          <Meter value={lv.progress} tone="amber" className="mt-6" label="Progress to next level" />
          <p className="t-label mt-2">
            {lv.into}/{lv.span} XP to level {lv.level + 1}
          </p>
        </Panel>
      </div>

      <section className="mt-12">
        <h2 className="t-display text-[40px]">Insignia</h2>
        <div className="mt-6 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-3 lg:grid-cols-7">
          {ACHIEVEMENTS.map((a) => {
            const at = s.achievements[a.id];
            return (
              <div key={a.id} className="flex flex-col items-center bg-bg-1 p-5 text-center" data-testid={at ? "insignia-earned" : "insignia-locked"}>
                <Insignia glyph={a.glyph} earned={!!at} size={64} />
                <p className={cx("mt-3 text-[14px]", at ? "text-ink" : "text-ink-3")}>{a.title}</p>
                <p className="mt-1 text-[12px] leading-snug text-ink-3">{a.detail}</p>
                <p className="t-label mt-2">{at ? new Date(at).toLocaleDateString("en-IN") : `+${a.reward} XP`}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-12 grid gap-6 lg:grid-cols-2">
        <Settings />
        <div className="space-y-6">
          <PlanPanel />
          <Account />
          <DataPanel />
        </div>
      </section>

      <section className="mt-12">
        <h2 className="t-display text-[40px]">Unlock track</h2>
        <p className="mt-2 text-[14.5px] text-ink-3">Cosmetic options and optional modes only. Every lesson and practice question is open from day one.</p>
        <ol className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {UNLOCKS.map((u) => {
            const ok = isUnlocked(s, u.id);
            return (
              <li key={u.id} className={cx("border p-4", ok ? "border-line-2" : "hatch border-line")}>
                <p className="t-label">
                  LV {u.level} · {u.kind}
                </p>
                <p className={cx("mt-1 text-[14.5px]", ok ? "text-ink" : "text-ink-3")}>{u.label}</p>
              </li>
            );
          })}
        </ol>
      </section>
      <Name onSave={(h) => update({ handle: h })} current={s.profile.handle} />
    </div>
  );
}

function AvatarEditor() {
  const s = useStore();
  const update = useStore((x) => x.updateProfile);
  const set = (k: keyof AvatarConfig, v: string) => update({ avatar: { ...s.profile.avatar, [k]: v } });
  return (
    <Panel className="grid gap-6 p-5 sm:grid-cols-[auto_1fr] md:p-6" ticks>
      <Avatar config={s.profile.avatar} size={150} />
      <div className="space-y-4">
        {(Object.keys(AVATAR_PARTS) as (keyof typeof AVATAR_PARTS)[]).map((k) => (
          <div key={k}>
            <Label>{k}</Label>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {AVATAR_PARTS[k].map((p) => {
                const ok = !p.unlock || isUnlocked(s, p.unlock);
                const lvl = UNLOCKS.find((u) => u.id === p.unlock)?.level;
                return (
                  <button key={p.id} className="chip" data-active={s.profile.avatar[k] === p.id} disabled={!ok} onClick={() => set(k, p.id)} title={ok ? p.label : `Unlocks at level ${lvl}`}>
                    {!ok && <Glyph name="lock" size={10} />}
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function Name({ current, onSave }: { current: string; onSave: (h: string) => void }) {
  const [v, setV] = useState(current);
  const [err, setErr] = useState<string | null>(null);
  return (
    <section className="mt-12 max-w-md">
      <Label>Call sign</Label>
      <form
        className="mt-2 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const r = ProfileSchema.shape.handle.safeParse(v);
          if (!r.success) return setErr(r.error.issues[0].message);
          setErr(null);
          onSave(r.data);
        }}
      >
        <input className="field-input" value={v} onChange={(e) => setV(e.target.value)} maxLength={24} aria-label="Call sign" />
        <button className="btn btn-sm">Save</button>
      </form>
      {err && <p className="mt-1 text-[13px] text-rust">{err}</p>}
    </section>
  );
}

function Toggle({ on, onChange, label, note }: { on: boolean; onChange: (v: boolean) => void; label: string; note: string }) {
  return (
    <button role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex w-full items-center gap-4 border-b border-line py-3 text-left">
      <span className="flex-1">
        <span className="block text-[15px]">{label}</span>
        <span className="t-label">{note}</span>
      </span>
      <span className={cx("relative h-5 w-9 border transition-colors", on ? "border-amber bg-amber" : "border-line-2")}>
        <span className={cx("absolute top-0.5 h-3.5 w-3.5 transition-all", on ? "left-[18px] bg-amber-ink" : "left-0.5 bg-ink-3")} />
      </span>
    </button>
  )
}

function Settings() {
  const p = useStore((s) => s.profile);
  const update = useStore((s) => s.updateProfile);
  return (
    <Panel className="p-5 md:p-6" id="settings">
      <Label>Settings</Label>
      <div className="mt-3">
        <div className="flex items-center gap-4 border-b border-line py-3">
          <span className="flex-1">
            <span className="block text-[15px]">Theme</span>
            <span className="t-label">Night shift or day shift</span>
          </span>
          <div className="flex gap-1">
            {(["night", "day"] as const).map((t) => (
              <button key={t} className="chip" data-active={p.theme === t} onClick={() => update({ theme: t })} data-testid={`theme-${t}`}>
                <Glyph name={t === "night" ? "moon" : "sun"} size={12} /> {t}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4 border-b border-line py-3">
          <span className="flex-1">
            <span className="block text-[15px]">Motion</span>
            <span className="t-label">System follows your OS reduced-motion setting</span>
          </span>
          <div className="flex gap-1">
            {(["system", "full", "reduced"] as const).map((t) => (
              <button key={t} className="chip" data-active={p.motion === t} onClick={() => update({ motion: t })}>
                {t}
              </button>
            ))}
          </div>
        </div>
        <Toggle on={p.cursor} onChange={(v) => update({ cursor: v })} label="Instrument cursor" note="Desktop only. Turn off to use the system cursor." />
        <Toggle on={p.smoothScroll} onChange={(v) => update({ smoothScroll: v })} label="Smooth scrolling" note="Slightly slower, eased scrolling on desktop" />
        <div className="grid grid-cols-3 gap-3 py-3">
          <label className="block">
            <span className="t-label">Exam date</span>
            <input type="date" className="field-input mt-1" value={p.examDate} onChange={(e) => e.target.value && update({ examDate: e.target.value })} />
          </label>
          <label className="block">
            <span className="t-label">Daily minutes</span>
            <input type="number" min={10} max={300} className="field-input mt-1" value={p.dailyMinutes} onChange={(e) => update({ dailyMinutes: Math.max(10, Math.min(300, Number(e.target.value) || 45)) })} />
          </label>
          <label className="block">
            <span className="t-label">Days per week</span>
            <input type="number" min={1} max={7} className="field-input mt-1" value={p.weeklyDaysTarget} onChange={(e) => update({ weeklyDaysTarget: Math.max(1, Math.min(7, Number(e.target.value) || 5)) })} />
          </label>
        </div>
      </div>
    </Panel>
  );
}

function Account() {
  const { status, email, lastSync } = useSync();
  return (
    <Panel className="p-5 md:p-6">
      <Label>Account and sync</Label>
      {!cloudEnabled() ? (
        <p className="mt-3 text-[14px] text-ink-3">Guest mode. This deployment has no cloud backend configured, so your progress lives in this browser (IndexedDB). Use export below to back it up.</p>
      ) : email ? (
        <div className="mt-3 space-y-3">
          <p className="text-[15px]">{email}</p>
          <p className="t-label">
            {status}
            {lastSync ? ` · last sync ${new Date(lastSync).toLocaleTimeString("en-IN")}` : ""}
          </p>
          <button
            className="btn btn-sm min-h-[44px]"
            onClick={async () => {
              await supabase()?.auth.signOut();
              useTierStore.getState().reset();
            }}
          >
            Sign out
          </button>
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          <p className="text-[14px] text-ink-3">Guest mode. Sign in to buy a plan and, on Navigator or Architect, sync across devices. Your progress on this device is merged into the account, never replaced.</p>
          <Link href="/auth" className="btn btn-sm btn-primary">
            Sign in or create account
          </Link>
        </div>
      )}
    </Panel>
  );
}

function DataPanel() {
  const replace = useStore((s) => s.replaceState);
  const reset = useStore((s) => s.reset);
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const email = useSync((x) => x.email);

  const exportData = () => {
    const data = snapshot(useStore.getState());
    const blob = new Blob([JSON.stringify({ format: "meridian-export", exportedAt: new Date().toISOString(), data }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `meridian-${data.profile.handle}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setMsg("Export downloaded.");
  };

  const importData = async (f: File) => {
    try {
      const json = JSON.parse(await f.text());
      const parsed = LearnerStateSchema.safeParse(json?.data ?? json);
      if (!parsed.success) return setMsg("That file is not a valid Meridian export.");
      replace(parsed.data as unknown as LearnerState);
      setMsg("Import complete.");
    } catch {
      setMsg("Could not read that file.");
    }
  };

  const wipe = async () => {
    const sb = supabase();
    if (sb && email) {
      const { data } = await sb.auth.getUser();
      if (data.user) {
        await sb.from("learner_state").delete().eq("user_id", data.user.id);
        await sb.from("public_profiles").delete().eq("user_id", data.user.id);
      }
    }
    reset();
    setConfirm(false);
    setMsg("All progress deleted.");
  };

  return (
    <Panel className="p-5 md:p-6" id="data">
      <Label>Your data</Label>
      <p className="mt-2 text-[14px] text-ink-3">Export everything as JSON, restore from an export, or delete all progress.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn btn-sm" onClick={exportData} data-testid="export-data">
          <Glyph name="export" size={13} /> Export JSON
        </button>
        <button className="btn btn-sm" onClick={() => file.current?.click()}>
          <Glyph name="import" size={13} /> Import
        </button>
        <input ref={file} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importData(e.target.files[0])} />
        {!confirm ? (
          <button className="btn btn-sm btn-ghost !text-rust" onClick={() => setConfirm(true)}>
            <Glyph name="trash" size={13} /> Delete all
          </button>
        ) : (
          <span className="flex items-center gap-2">
            <span className="t-label !text-rust">This cannot be undone{email ? " and removes cloud data" : ""}.</span>
            <button className="btn btn-sm !border-rust !text-rust" onClick={wipe}>
              Confirm delete
            </button>
            <button className="btn btn-sm btn-ghost" onClick={() => setConfirm(false)}>
              Cancel
            </button>
          </span>
        )}
      </div>
      {msg && <p className="t-label mt-3 !text-teal">{msg}</p>}
    </Panel>
  );
}
