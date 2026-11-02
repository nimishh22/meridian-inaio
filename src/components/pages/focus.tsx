"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useStore } from "@/lib/store";
import { recommendation } from "@/lib/engine/analysis";
import { dayKey } from "@/lib/engine/util";
import { Hydrated } from "../gate";
import { Glyph } from "../glyphs";
import { cx, Label, PageHead, Panel } from "../ui";

export function FocusView() {
  return (
    <Hydrated>
      <Inner />
    </Hydrated>
  );
}

type Phase = "setup" | "work" | "break" | "done";

/**
 * Focus mode: a full-screen, chrome-free work timer with scheduled breaks. Counts questions
 * answered during the session from the real attempt log, then writes a session record.
 */
function Inner() {
  const s = useStore();
  const logFocus = useStore((x) => x.logFocus);
  const rec = recommendation(s);
  const [objective, setObjective] = useState(rec.title);
  const [work, setWork] = useState(25);
  const [brk, setBrk] = useState(5);
  const [blocks, setBlocks] = useState(2);
  const [phase, setPhase] = useState<Phase>("setup");
  const [block, setBlock] = useState(1);
  const [endsAt, setEndsAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [paused, setPaused] = useState<number | null>(null);
  const startedAt = useRef<string>("");
  const attemptsAtStart = useRef(0);
  const workedMs = useRef(0);
  const segStart = useRef(0);

  useEffect(() => {
    if (phase !== "work" && phase !== "break") return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [phase]);

  const left = paused !== null ? paused : Math.max(0, endsAt - now);

  useEffect(() => {
    if (paused !== null || (phase !== "work" && phase !== "break") || left > 0) return;
    if (phase === "work") {
      workedMs.current += Date.now() - segStart.current;
      if (block >= blocks) return finish(true);
      setPhase("break");
      setEndsAt(Date.now() + brk * 60_000);
    } else {
      setBlock((b) => b + 1);
      setPhase("work");
      segStart.current = Date.now();
      setEndsAt(Date.now() + work * 60_000);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, phase, paused]);

  function begin() {
    startedAt.current = new Date().toISOString();
    attemptsAtStart.current = s.attempts.length;
    workedMs.current = 0;
    segStart.current = Date.now();
    setBlock(1);
    setPhase("work");
    setEndsAt(Date.now() + work * 60_000);
  }

  function finish(completed: boolean) {
    if (phase === "work" && paused === null) workedMs.current += Date.now() - segStart.current;
    const minutes = Math.round(workedMs.current / 60000);
    logFocus({ startedAt: startedAt.current, minutes, objective: objective.slice(0, 300), completed: completed || minutes >= 20, questions: useStore.getState().attempts.length - attemptsAtStart.current });
    setPhase("done");
  }

  const todays = s.focus.filter((f) => dayKey(f.startedAt) === dayKey());

  if (phase === "setup")
    return (
      <div>
        <PageHead index="10" kicker="Focus · Deep work" title={<>Focus.</>}>
          One objective, one clock, scheduled breaks. Sessions of 20 minutes or more earn 20 XP (up to three per day).
        </PageHead>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <Panel className="space-y-6 p-6 md:p-8" ticks>
            <div>
              <label htmlFor="obj" className="t-label">
                Objective
              </label>
              <input id="obj" className="field-input mt-2" value={objective} onChange={(e) => setObjective(e.target.value)} maxLength={300} />
            </div>
            <div className="grid grid-cols-3 gap-4">
              {[
                { l: "Work (min)", v: work, set: setWork, opts: [15, 25, 40, 50] },
                { l: "Break (min)", v: brk, set: setBrk, opts: [3, 5, 10] },
                { l: "Blocks", v: blocks, set: setBlocks, opts: [1, 2, 3, 4] },
              ].map((f) => (
                <div key={f.l}>
                  <Label>{f.l}</Label>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {f.opts.map((o) => (
                      <button key={o} className="chip" data-active={f.v === o} onClick={() => f.set(o)}>
                        {o}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <p className="t-label">
              Total {work * blocks + brk * (blocks - 1)} minutes · {blocks} × {work} min work
            </p>
            <button className="btn btn-primary" onClick={begin} data-testid="start-focus">
              Begin focus
            </button>
          </Panel>
          <Panel className="p-6">
            <Label>Today</Label>
            {todays.length ? (
              <ul className="mt-3 divide-y divide-line">
                {todays.map((f) => (
                  <li key={f.id} className="flex justify-between py-2 text-[14px]">
                    <span className="truncate text-ink-2">{f.objective}</span>
                    <span className="t-num text-[12px]">
                      {f.minutes}m · {f.questions}q
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[14px] text-ink-3">No sessions yet today.</p>
            )}
          </Panel>
        </div>
      </div>
    );

  if (phase === "done") {
    const last = s.focus[s.focus.length - 1];
    return (
      <div className="mx-auto max-w-2xl pt-16 text-center">
        <p className="t-label">Session summary</p>
        <p className="t-display mt-4 text-[80px] leading-none">{last?.minutes ?? 0} min</p>
        <p className="mt-4 text-[16px] text-ink-2">{last?.objective}</p>
        <p className="t-label mt-3">
          {last?.questions ?? 0} questions answered · {last?.completed ? "completed" : "ended early"}
        </p>
        <div className="mt-8 flex justify-center gap-2">
          <button className="btn" onClick={() => setPhase("setup")}>
            New session
          </button>
          <Link href="/" className="btn btn-primary">
            Back to Bridge
          </Link>
        </div>
      </div>
    );
  }

  const total = (phase === "work" ? work : brk) * 60_000;
  const mm = Math.floor(left / 60000);
  const ss = Math.floor((left % 60000) / 1000);
  return (
    <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-bg px-6" data-testid="focus-room">
      <p className={cx("t-label", phase === "break" && "!text-teal")}>{phase === "work" ? `Block ${block} of ${blocks}` : "Break. Stand up, look far away."}</p>
      <p className="mt-6 max-w-2xl text-center text-[18px] text-ink-2">{objective}</p>
      <div className="relative mt-10">
        <svg width="300" height="300" viewBox="0 0 300 300" aria-hidden>
          <circle cx="150" cy="150" r="140" fill="none" stroke="var(--line)" />
          {Array.from({ length: 60 }, (_, i) => (
            <line key={i} x1="150" y1="14" x2="150" y2={i % 5 ? 20 : 26} stroke="var(--line-2)" transform={`rotate(${i * 6} 150 150)`} />
          ))}
          <motion.circle cx="150" cy="150" r="140" fill="none" stroke={phase === "work" ? "var(--amber)" : "var(--teal)"} strokeWidth="2" pathLength={1} strokeDasharray="1 1" animate={{ strokeDashoffset: 1 - left / total }} transform="rotate(-90 150 150)" transition={{ duration: 0.25 }} />
        </svg>
        <p className="t-num absolute inset-0 flex items-center justify-center text-[64px]" role="timer">
          {String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}
        </p>
      </div>
      <div className="mt-10 flex gap-2">
        <button
          className="btn"
          onClick={() => {
            if (paused === null) {
              if (phase === "work") workedMs.current += Date.now() - segStart.current;
              segStart.current = Date.now(); // nothing accrues while paused
              setPaused(left);
            } else {
              segStart.current = Date.now();
              setEndsAt(Date.now() + paused);
              setPaused(null);
            }
          }}
        >
          <Glyph name={paused === null ? "pause" : "play"} size={14} /> {paused === null ? "Pause" : "Resume"}
        </button>
        <Link href="/drill?mode=mixed" target="_blank" className="btn">
          Open drill in new tab
        </Link>
        <button className="btn btn-ghost" onClick={() => finish(false)}>
          End session
        </button>
      </div>
    </div>
  );
}
