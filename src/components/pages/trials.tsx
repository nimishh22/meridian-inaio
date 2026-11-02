"use client";

import { bankFor, useBankVersion } from "@/lib/bank";
import { useTier } from "@/lib/entitlements";
import { can, type Tier } from "@/lib/plans";
import { UpgradeCard } from "../billing/upgrade";
import { useState } from "react";
import { TOPIC_BY_ID } from "@/content/syllabus";
import type { Question } from "@/content/types";
import { useStore } from "@/lib/store";
import { topicSnapshot } from "@/lib/engine/analysis";
import { rng, shuffle, hash } from "@/lib/engine/util";
import type { ChallengeRun } from "@/lib/types";
import { Hydrated } from "../gate";
import { Glyph } from "../glyphs";
import { Session } from "../session";
import { cx, Label, PageHead, Panel } from "../ui";

export function TrialsView() {
  return (
    <Hydrated>
      <Inner />
    </Hydrated>
  );
}

/** Builds a deterministic challenge set. Same seed gives the same questions (used for shared challenges too). */
export function challengeSet(kind: ChallengeRun["kind"], seed: number, bank: Question[], topicId?: string): Question[] {
  const r = rng(seed);
  const base = bank.filter((q) => !q.caseId);
  if (kind === "speed") return shuffle(base.filter((q) => q.difficulty <= 2), r).slice(0, 10);
  if (kind === "gauntlet") return shuffle(base.filter((q) => q.difficulty === 3), r).slice(0, 15);
  if (kind === "mastery" && topicId) return shuffle(base.filter((q) => q.topic === topicId), r).sort((a, b) => b.difficulty - a.difficulty).slice(0, 8);
  // mixed and accuracy: one question per distinct station
  const seen = new Set<string>();
  const out: Question[] = [];
  for (const q of shuffle(base, r)) {
    if (seen.has(q.topic)) continue;
    seen.add(q.topic);
    out.push(q);
    if (out.length === 12) break;
  }
  return out;
}

const DEFS: { kind: ChallengeRun["kind"]; title: string; rule: string; time?: number; need: Tier }[] = [
  { kind: "accuracy", title: "Precision trial", rule: "12 questions from 12 stations, untimed. Clear it with 10 or more correct.", need: "pro" },
  { kind: "mixed", title: "Cross-field sweep", rule: "12 stations, 12 minutes. Interleaving is the strongest test of real recall.", time: 720, need: "pro" },
  { kind: "speed", title: "Speed round", rule: "10 bearing and traverse questions in 5 minutes. Calm speed comes from fluency.", time: 300, need: "elite" },
  { kind: "gauntlet", title: "The Gauntlet", rule: "15 summit-difficulty problems in 25 minutes.", time: 1500, need: "elite" },
];

function Inner() {
  const s = useStore();
  const log = useStore((x) => x.logChallenge);
  const [active, setActive] = useState<{ kind: ChallengeRun["kind"]; qs: Question[]; title: string; time?: number; topicId?: string } | null>(null);
  const stable = topicSnapshot(s).filter((x) => x.tier >= 3);
  const tier = useTier();
  useBankVersion();
  const bank = bankFor(tier);

  if (active)
    return (
      <Session
        questions={active.qs}
        mode="challenge"
        title={active.title}
        timeLimitSec={active.time}
        onFinish={(r, seconds) => log({ kind: active.kind, topicId: active.topicId, correct: r.filter((x) => x.correct).length, total: active.qs.length, seconds })}
        onExit={() => setActive(null)}
      />
    );

  const best = (k: ChallengeRun["kind"]) => s.challenges.filter((c) => c.kind === k).reduce((a, c) => Math.max(a, c.correct), 0);

  return (
    <div>
      <PageHead index="07" kicker="Trials · Optional challenges" title={<>Trials.</>}>
        Optional, syllabus-only challenges. The first run of each trial per day pays 2 XP per correct answer, plus a 20 XP bonus once per day for 80% accuracy. Lessons and practice never depend on these.
      </PageHead>
      {!can(tier, "trials") && (
        <UpgradeCard feature="trials" title="Trials are part of Navigator" className="mb-8">
          Precision, Cross-field and Mastery trials come with Navigator. Speed round and the Gauntlet are Architect challenges.
        </UpgradeCard>
      )}
      <div className="grid gap-6 md:grid-cols-2">
        {DEFS.map((d) => {
          const locked = !can(tier, d.need === "elite" ? "challenge-elite" : "trials");
          return (
            <Panel key={d.kind} className={cx("flex flex-col p-6 md:p-8", locked && "hatch")} ticks={!locked}>
              <div className="flex items-start justify-between">
                <Label>{d.time ? `${Math.round(d.time / 60)} min` : "Untimed"}</Label>
                <span className="t-label">Best {best(d.kind)}</span>
              </div>
              <h2 className="t-display mt-3 text-[40px]">{d.title}</h2>
              <p className="mt-2 text-[15px] text-ink-2">{d.rule}</p>
              <div className="mt-auto pt-8">
                {locked ? (
                  <p className="t-label flex items-center gap-2">
                    <Glyph name="lock" size={14} /> {d.need === "elite" ? "Architect (Elite)" : "Navigator (Pro)"}
                  </p>
                ) : (
                  <button className="btn btn-primary" onClick={() => setActive({ kind: d.kind, qs: challengeSet(d.kind, Date.now(), bank), title: d.title, time: d.time })} data-testid={`trial-${d.kind}`}>
                    Begin trial
                  </button>
                )}
              </div>
            </Panel>
          );
        })}
      </div>

      <section className="mt-12">
        <h2 className="t-display text-[36px]">Mastery challenges</h2>
        <p className="mt-2 text-[15px] text-ink-3">Open for any station you have brought to the Stable tier. Eight questions, hardest first.</p>
        {stable.length ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {stable.map((x) => (
              <button key={x.topic.id} disabled={!can(tier, "trials")} className="panel p-5 text-left hover:bg-bg-2 disabled:opacity-50" onClick={() => setActive({ kind: "mastery", topicId: x.topic.id, qs: challengeSet("mastery", hash(x.topic.id + Date.now()), bank, x.topic.id), title: `Mastery: ${x.topic.title}` })}>
                <span className="t-num text-[11px] text-ink-4">{x.topic.code}</span>
                <p className="mt-1 text-[16px]">{TOPIC_BY_ID[x.topic.id].title}</p>
                <p className="t-label mt-2">{Math.round(x.mastery * 100)}% mastery</p>
              </button>
            ))}
          </div>
        ) : (
          <p className="hatch mt-5 border border-line p-6 text-[14px] text-ink-3">No station is Stable yet (65% mastery). Keep drilling.</p>
        )}
      </section>
    </div>
  );
}
