"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { freeQuestions } from "@/lib/bank";
import { cloudEnabled } from "@/lib/supabase";
import { useTier } from "@/lib/entitlements";
import { UpgradeCard } from "../billing/upgrade";
import { hash } from "@/lib/engine/util";
import { useSync } from "../shell/sync";
import { Hydrated } from "../gate";
import { Session } from "../session";
import { challengeSet } from "./trials";
import type { Question } from "@/content/types";
import { Label, PageHead, Panel, Empty } from "../ui";

export function CrewView() {
  return (
    <Hydrated>
      <Inner />
    </Hydrated>
  );
}

type Row = { handle: string; level: number; xp: number; weekly_xp: number };

/**
 * Optional social layer. The leaderboard only shows call signs of users who opted in, and only
 * exists when cloud sync is configured. Shared challenges work offline: a code deterministically
 * generates the same question set on every device, so friends can compare scores directly.
 */
function Inner() {
  const s = useStore();
  const update = useStore((x) => x.updateProfile);
  const log = useStore((x) => x.logChallenge);
  const email = useSync((x) => x.email);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [mine] = useState(() => Math.random().toString(36).slice(2, 8).toUpperCase());
  const [run, setRun] = useState<{ qs: Question[]; code: string } | null>(null);

  const elite = useTier() === "elite";
  useEffect(() => {
    if (!elite) return;
    let live = true;
    fetch("/api/leaderboard", { cache: "no-store" })
      .then(async (r) => {
        if (!live) return;
        if (!r.ok) return setErr("Leaderboard is unavailable right now.");
        setRows(((await r.json()).rows as Row[]) ?? []);
      })
      .catch(() => live && setErr("Leaderboard is unavailable offline."));
    return () => {
      live = false;
    };
  }, [elite, s.profile.leaderboardOptIn]);

  if (run)
    return (
      <Session
        questions={run.qs}
        mode="challenge"
        title={`Shared challenge ${run.code}`}
        timeLimitSec={600}
        onFinish={(r, seconds) => log({ kind: "mixed", correct: r.filter((x) => x.correct).length, total: run.qs.length, seconds })}
        onExit={() => setRun(null)}
      />
    );

  const startCode = (c: string) => {
    const clean = c.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
    if (clean.length < 4) return;
    setRun({ code: clean, qs: challengeSet("mixed", hash("crew:" + clean), freeQuestions()) });
  };

  return (
    <div>
      <PageHead index="11" kicker="Crew · Optional" title={<>Crew.</>}>
        Entirely optional. Nothing in your learning depends on it, and nothing personal is shared beyond a call sign you choose to publish.
      </PageHead>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Panel className="p-5 md:p-6">
          <div className="flex items-center justify-between">
            <Label>Weekly leaderboard</Label>
            {cloudEnabled() && email && elite && (
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={s.profile.leaderboardOptIn} onChange={(e) => update({ leaderboardOptIn: e.target.checked })} />
                <span className="t-label">Show my call sign</span>
              </label>
            )}
          </div>
          {!cloudEnabled() ? (
            <div className="mt-4">
              <Empty title="Cloud features are off.">This deployment has no account backend configured, so there is no shared leaderboard. Shared challenge codes still work.</Empty>
            </div>
          ) : !elite ? (
            <div className="mt-4">
              <UpgradeCard feature="leaderboard" compact title="The leaderboard is an Architect feature">
                Elite members can publish their call sign and see the weekly board, marked with the Architect badge.
              </UpgradeCard>
            </div>
          ) : !email ? (
            <div className="mt-4">
              <Empty title="Sign in to join." action={<Link href="/auth" className="btn btn-sm">Sign in</Link>}>
                Joining is opt-in. Only your call sign, level and XP are shown.
              </Empty>
            </div>
          ) : err ? (
            <p className="mt-4 text-[14px] text-rust">{err}</p>
          ) : !rows ? (
            <div className="skeleton mt-4 h-48" />
          ) : rows.length ? (
            <ol className="mt-4 divide-y divide-line">
              {rows.map((r, i) => (
                <li key={r.handle + i} className="grid grid-cols-[32px_1fr_60px_80px] items-center gap-3 py-2.5">
                  <span className="t-num text-[12px] text-ink-4">{i + 1}</span>
                  <span className="flex items-center gap-2 text-[15px]">
                    {r.handle}
                    <span className="t-label border border-amber px-1 !text-[9px] !text-amber">Architect</span>
                  </span>
                  <span className="t-label">LV {r.level}</span>
                  <span className="t-num text-right text-[13px] text-amber">{r.weekly_xp} XP</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-4 text-[14px] text-ink-3">No one has opted in yet.</p>
          )}
        </Panel>
        <Panel className="p-5 md:p-6" ticks>
          <Label>Shared challenge</Label>
          <p className="mt-2 text-[14.5px] text-ink-2">A code generates the same 12 questions on any device. Send yours to a friend, both run it, compare scores.</p>
          <div className="mt-5 flex items-center gap-3">
            <span className="t-num border border-line-2 px-3 py-2 text-[22px] tracking-[0.2em]">{mine}</span>
            <button className="btn btn-sm btn-primary" onClick={() => startCode(mine)}>
              Run my code
            </button>
          </div>
          <form
            className="mt-6 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              startCode(code);
            }}
          >
            <input className="field-input t-num uppercase" placeholder="Friend's code" value={code} onChange={(e) => setCode(e.target.value)} maxLength={8} aria-label="Challenge code" />
            <button className="btn btn-sm">Run</button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
