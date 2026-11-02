"use client";

import { bankFor, getQuestion, standaloneFor, useBankVersion } from "@/lib/bank";
import { useTier } from "@/lib/entitlements";
import { FREE_LIMITS } from "@/lib/plans";
import { dayKey } from "@/lib/engine/util";
import { UpgradeCard } from "../billing/upgrade";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { SECTORS, TOPICS, TOPIC_BY_ID } from "@/content/syllabus";
import type { Question } from "@/content/types";
import { useStore } from "@/lib/store";
import { targetedSet, targetedUnlocked, weaknessModel, breakdowns, timeInsight } from "@/lib/engine/analysis";
import { rng, shuffle } from "@/lib/engine/util";
import type { PracticeMode } from "@/lib/types";
import { Hydrated } from "../gate";
import { Session } from "../session";
import { Glyph } from "../glyphs";
import { cx, DIFF_LABEL, Empty, Label, Meter, PageHead, Panel } from "../ui";

type Mode = "topic" | "mixed" | "wrong" | "bookmarks" | "targeted";

export function DrillView() {
  return (
    <Hydrated>
      <Inner />
    </Hydrated>
  );
}

function Inner() {
  const params = useSearchParams();
  const router = useRouter();
  const s = useStore();
  const initialMode = (params.get("mode") as Mode) || (params.get("topic") ? "topic" : "mixed");
  const [mode, setMode] = useState<Mode>(initialMode);
  const [topic, setTopic] = useState(params.get("topic") ?? TOPICS[0].id);
  const [diff, setDiff] = useState<0 | 1 | 2 | 3>(0);
  const [count, setCount] = useState(10);
  const [timed, setTimed] = useState(false);
  const [session, setSession] = useState<Question[] | null>(null);
  const unlocked = targetedUnlocked(s);

  const wrongIds = useMemo(() => {
    const last: Record<string, boolean> = {};
    s.attempts.forEach((a) => (last[a.qid] = a.correct));
    return Object.entries(last).filter(([, ok]) => !ok).map(([id]) => id);
  }, [s.attempts]);

  const tier = useTier();
  const bankVersion = useBankVersion();
  const paid = tier !== "free";
  const modeLocked = !paid && mode !== "topic";
  const today = dayKey();
  const usedToday = s.attempts.filter((a) => a.mode === "topic" && dayKey(a.at) === today).length;
  const freeLeft = Math.max(0, FREE_LIMITS.drillPerDay - usedToday);
  const capped = !paid && freeLeft === 0;

  const pool = useMemo(() => {
    const bank = bankFor(tier);
    const known = (ids: string[]) => ids.map((id) => getQuestion(id)).filter((q): q is Question => !!q && !q.caseId);
    let p: Question[];
    if (mode === "topic") p = standaloneFor(tier, topic);
    else if (mode === "wrong") p = known(wrongIds);
    else if (mode === "bookmarks") p = known(s.bookmarks.questions);
    else if (mode === "targeted") p = unlocked ? targetedSet(s, bank, 40, 1) : [];
    else p = bank.filter((q) => !q.caseId);
    return diff ? p.filter((q) => q.difficulty === diff) : p;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, topic, diff, wrongIds, s, unlocked, tier, bankVersion]);

  const size = paid ? count : Math.min(count, freeLeft);
  const start = () => {
    const r = rng(Date.now());
    let list = mode === "targeted" ? targetedSet(s, bankFor(tier), size, Date.now()) : shuffle(pool, r);
    if (diff && mode === "targeted") list = list.filter((q) => q.difficulty === diff);
    setSession(list.slice(0, size));
  };

  if (session && session.length) {
    const sessionMode: PracticeMode = mode === "targeted" ? "targeted" : mode === "topic" ? "topic" : mode === "wrong" ? "revision" : "mixed";
    return (
      <Session
        questions={session}
        mode={sessionMode}
        title={mode === "topic" ? `Drill ${TOPIC_BY_ID[topic].code}` : mode === "targeted" ? "Targeted practice" : mode === "wrong" ? "Wrong-answer repair" : mode === "bookmarks" ? "Bookmarked set" : "Mixed survey"}
        timeLimitSec={timed && paid ? session.length * 75 : undefined}
        onExit={() => {
          setSession(null);
          router.replace("/drill");
        }}
      />
    );
  }

  const MODES: { id: Mode; label: string; note: string; locked?: boolean; pro?: boolean }[] = [
    { id: "topic", label: "By station", note: paid ? "One topic at a time" : `${freeLeft} of ${FREE_LIMITS.drillPerDay} free today` },
    { id: "mixed", label: "Mixed", note: "Interleaved across the syllabus", pro: !paid },
    { id: "wrong", label: "Wrong answers", note: `${wrongIds.length} to repair`, pro: !paid },
    { id: "bookmarks", label: "Bookmarked", note: `${s.bookmarks.questions.length} saved`, pro: !paid },
    { id: "targeted", label: "Targeted", note: !paid ? "Built from your weak spots" : unlocked ? "Built from your weak spots" : "Unlocks after first mock", locked: paid && !unlocked, pro: !paid },
  ];

  return (
    <div>
      <PageHead index="03" kicker="Drill · Practice" title={<>Drill.</>}>
        Practice is where mastery is measured. First correct answers earn XP. Wrong answers go straight into spaced revision.
      </PageHead>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Panel className="p-5 md:p-7" ticks>
          <Label>01 · Mode</Label>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {MODES.map((m) => (
              <button key={m.id} onClick={() => !m.locked && setMode(m.id)} disabled={m.locked} aria-pressed={mode === m.id} className={cx("flex items-start gap-3 border p-3 text-left transition-colors", mode === m.id ? "border-ink-2 bg-bg-2" : "border-line hover:border-line-2", m.locked && "hatch opacity-60")} data-testid={`mode-${m.id}`}>
                <span className={cx("mt-1 h-2.5 w-2.5 border", mode === m.id ? "border-amber bg-amber" : "border-line-2")} />
                <span>
                  <span className="block text-[15px]">{m.label}</span>
                  <span className="t-label">{m.note}</span>
                </span>
                {m.locked && <Glyph name="lock" size={14} className="ml-auto text-ink-3" />}
                {m.pro && <span className="t-label ml-auto !text-amber">Pro</span>}
              </button>
            ))}
          </div>

          {mode === "topic" && (
            <div className="mt-6">
              <Label>02 · Station</Label>
              <select className="field-input mt-3" value={topic} onChange={(e) => setTopic(e.target.value)} aria-label="Station">
                {(Object.keys(SECTORS) as (keyof typeof SECTORS)[]).map((k) => (
                  <optgroup key={k} label={`${SECTORS[k].index} ${SECTORS[k].title}`}>
                    {TOPICS.filter((t) => t.sector === k).map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.code} {t.title}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          )}

          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            <div>
              <Label>Difficulty</Label>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {([0, 1, 2, 3] as const).map((d) => (
                  <button key={d} className="chip" data-active={diff === d} onClick={() => setDiff(d)}>
                    {d === 0 ? "Any" : DIFF_LABEL[d]}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label>Questions</Label>
              <div className="mt-3 flex gap-1.5">
                {[5, 10, 20].map((n) => (
                  <button key={n} className="chip" data-active={count === n} onClick={() => setCount(n)}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label>Clock</Label>
              <div className="mt-3 flex gap-1.5">
                <button className="chip" data-active={!timed} onClick={() => setTimed(false)}>
                  Untimed
                </button>
                <button className="chip" data-active={timed} onClick={() => paid && setTimed(true)} disabled={!paid} title={paid ? undefined : "Timer is part of Pro"}>
                  75s each {!paid && <span className="!text-amber">Pro</span>}
                </button>
              </div>
            </div>
          </div>

          {modeLocked ? (
            <UpgradeCard feature="drill-modes" title="Unlock every drill mode" className="mt-8">
              Mixed, wrong-answer, bookmarked and Targeted drills, unlimited questions and the timer are part of Navigator. By-station drills stay free.
            </UpgradeCard>
          ) : capped ? (
            <UpgradeCard feature="drill-unlimited" title="Today's 25 free questions are done" className="mt-8">
              Free drills reset at midnight. Navigator removes the daily limit. Recall reviews and lesson checks stay free and unlimited.
            </UpgradeCard>
          ) : (
            <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-line pt-6">
              <button className="btn btn-primary min-h-[44px]" onClick={start} disabled={!pool.length} data-testid="start-drill">
                Start {Math.min(size, pool.length)} questions
              </button>
              <span className="t-label">
                {pool.length} available{!paid ? ` · ${freeLeft} free left today` : ""}
              </span>
            </div>
          )}
        </Panel>

        <div className="space-y-8">{mode === "targeted" && unlocked && paid ? <TargetingReport /> : <History />}</div>
      </div>
    </div>
  );
}

/** Transparent explanation of the Targeted Practice algorithm, computed live. */
function TargetingReport() {
  const s = useStore();
  const tier = useTier();
  const w = weaknessModel(s, bankFor(tier)).slice(0, 5);
  const bd = breakdowns(s);
  const ti = timeInsight(s.mocks);
  return (
    <Panel className="p-5 md:p-6">
      <Label>How your set is chosen</Label>
      <p className="mt-2 text-[14px] text-ink-3">Each station gets a weakness score from five weighted signals. The top three supply 5, 4 and 3 questions: items you missed first, then unseen ones, biased toward your weakest difficulty.</p>
      <ol className="mt-5 space-y-5">
        {w.map((x, i) => (
          <li key={x.topicId}>
            <div className="flex items-baseline justify-between">
              <p className="text-[15px]">
                <span className="t-num mr-2 text-[11px] text-ink-4">{i + 1}</span>
                {TOPIC_BY_ID[x.topicId].title}
              </p>
              <span className="t-num text-[13px] text-amber">{(x.score * 100).toFixed(0)}</span>
            </div>
            <div className="mt-2 grid gap-1">
              {x.parts.map((p) => (
                <div key={p.label} className="grid grid-cols-[1fr_90px_44px] items-center gap-3">
                  <span className="t-label">{p.label} ×{p.weight}</span>
                  <Meter value={p.value} cells={10} tone="rust" />
                  <span className="t-num text-right text-[11px] text-ink-3">{(p.value * 100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-3">
        {(["1", "2", "3"] as const).map((d) => (
          <div key={d}>
            <Label>{DIFF_LABEL[Number(d) as 1 | 2 | 3]}</Label>
            <p className="t-num mt-1 text-[18px]">{bd.difficulty[d] ? Math.round((bd.difficulty[d].c / bd.difficulty[d].n) * 100) : 0}%</p>
          </div>
        ))}
      </div>
      {ti && (
        <p className="mt-4 text-[13.5px] text-ink-3">
          Last mock: used {Math.round(ti.usedShare * 100)}% of the time, {ti.unanswered} unanswered, {ti.avgSec.toFixed(0)}s average per item{ti.auto ? ", auto-submitted at the bell" : ""}.
        </p>
      )}
    </Panel>
  );
}

function History() {
  const attempts = useStore((s) => s.attempts);
  const recent = [...attempts].reverse().slice(0, 14);
  if (!recent.length)
    return (
      <Empty title="No history yet.">
        Your last answers appear here with time taken and result. Start with a short mixed drill to calibrate.
      </Empty>
    );
  return (
    <Panel className="p-5 md:p-6">
      <div className="flex items-baseline justify-between">
        <Label>Question history</Label>
        <Link href="/log" className="t-label hover:text-ink">
          Full log →
        </Link>
      </div>
      <ul className="mt-3 divide-y divide-line">
        {recent.map((a) => {
          const q = getQuestion(a.qid);
          return (
            <li key={a.id} className="grid grid-cols-[14px_56px_1fr_48px] items-center gap-3 py-2.5 text-[13.5px]">
              <span className={cx("h-2 w-2", a.correct ? "bg-teal" : "bg-rust")} aria-label={a.correct ? "correct" : "incorrect"} />
              <span className="t-num text-[11px] text-ink-4">{TOPIC_BY_ID[a.topic]?.code}</span>
              <span className="truncate text-ink-2">{q?.prompt.replace(/\$/g, "").slice(0, 70)}</span>
              <span className="t-num text-right text-[11px] text-ink-3">{Math.round(a.ms / 1000)}s</span>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
