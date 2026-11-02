"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Question } from "@/content/types";
import { TOPIC_BY_ID } from "@/content/syllabus";
import type { PracticeMode } from "@/lib/types";
import { PracticeCard } from "./question";
import { Glyph } from "./glyphs";
import { cx, Label, Panel } from "./ui";

export interface SessionResult {
  qid: string;
  correct: boolean;
  xp: number;
  ms: number;
}

/**
 * Runs a sequence of questions. Optional total time limit: when it expires the session ends and
 * unanswered questions are reported as skipped (not graded wrong).
 */
export function Session({ questions, mode, title, timeLimitSec, onFinish, onExit }: { questions: Question[]; mode: PracticeMode; title: string; timeLimitSec?: number; onFinish?: (r: SessionResult[], seconds: number) => void; onExit: () => void }) {
  const [i, setI] = useState(0);
  const [results, setResults] = useState<SessionResult[]>([]);
  const [over, setOver] = useState(false);
  const [left, setLeft] = useState(timeLimitSec ?? 0);
  const started = useRef(0);
  const finished = useRef(false);

  useEffect(() => {
    started.current = Date.now();
  }, []);

  const finish = (r: SessionResult[]) => {
    if (finished.current) return;
    finished.current = true;
    setOver(true);
    onFinish?.(r, Math.round((Date.now() - started.current) / 1000));
  };

  useEffect(() => {
    if (!timeLimitSec || over) return;
    const t = setInterval(() => {
      const l = timeLimitSec - Math.floor((Date.now() - started.current) / 1000);
      setLeft(Math.max(0, l));
      if (l <= 0) {
        clearInterval(t);
        setResults((r) => {
          finish(r);
          return r;
        });
      }
    }, 250);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLimitSec, over]);

  if (over) return <Summary results={results} questions={questions} title={title} onExit={onExit} />;
  const q = questions[i];
  const correct = results.filter((r) => r.correct).length;

  return (
    <div className="pt-6">
      <div className="sticky top-14 z-20 -mx-4 mb-6 border-b border-line bg-bg px-4 py-3 md:-mx-8 md:px-8">
        <div className="flex flex-wrap items-center gap-4">
          <button className="t-label flex items-center gap-2 hover:text-ink" onClick={() => finish(results)}>
            <Glyph name="close" size={12} /> End
          </button>
          <p className="t-label !text-ink">{title}</p>
          <div className="flex flex-1 gap-[3px]" aria-label={`Question ${i + 1} of ${questions.length}`}>
            {questions.map((x, k) => {
              const r = results.find((y) => y.qid === x.id);
              return <span key={x.id} className={cx("h-1.5 flex-1", r ? (r.correct ? "bg-teal" : "bg-rust") : k === i ? "bg-ink-2" : "bg-line")} />;
            })}
          </div>
          <span className="t-num text-[12px] text-ink-2">
            {correct}/{results.length}
          </span>
          {timeLimitSec ? (
            <span className={cx("t-num flex items-center gap-1.5 text-[14px]", left < 30 ? "text-rust" : "text-ink")}>
              <Glyph name="timer" size={14} />
              {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
            </span>
          ) : null}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={q.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3, ease: [0.22, 0.8, 0.24, 1] }} className="mx-auto max-w-3xl">
          <PracticeCard
            key={q.id}
            q={q}
            mode={mode}
            index={i}
            total={questions.length}
            onDone={(r) => setResults((x) => [...x, { qid: q.id, ...r }])}
            onNext={() => (i + 1 < questions.length ? setI(i + 1) : finish(results))}
            nextLabel={i + 1 < questions.length ? "Next" : "Finish"}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Summary({ results, questions, title, onExit }: { results: SessionResult[]; questions: Question[]; title: string; onExit: () => void }) {
  const correct = results.filter((r) => r.correct).length;
  const xp = results.reduce((a, r) => a + r.xp, 0);
  const avg = results.length ? results.reduce((a, r) => a + r.ms, 0) / results.length / 1000 : 0;
  const skipped = questions.length - results.length;
  const wrong = results.filter((r) => !r.correct);
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-3xl pt-10" data-testid="session-summary">
      <p className="t-label mb-4">{title} · complete</p>
      <h1 className="t-display text-[56px] md:text-[80px]">
        {correct}
        <span className="text-ink-4">/{questions.length}</span> <em>{correct / Math.max(1, questions.length) >= 0.8 ? "Clean run." : correct / Math.max(1, questions.length) >= 0.5 ? "Holding steady." : "Data gathered."}</em>
      </h1>
      <div className="mt-8 grid grid-cols-2 gap-6 border-y border-line py-6 sm:grid-cols-4">
        <div>
          <Label>Accuracy</Label>
          <p className="t-num mt-1 text-[26px]">{results.length ? Math.round((correct / results.length) * 100) : 0}%</p>
        </div>
        <div>
          <Label>XP earned</Label>
          <p className="t-num mt-1 text-[26px] text-amber">+{xp}</p>
        </div>
        <div>
          <Label>Avg time</Label>
          <p className="t-num mt-1 text-[26px]">{avg.toFixed(0)}s</p>
        </div>
        <div>
          <Label>Skipped</Label>
          <p className="t-num mt-1 text-[26px]">{skipped}</p>
        </div>
      </div>
      {wrong.length > 0 && (
        <Panel className="mt-8 p-5">
          <Label>Missed. Each is now in your Recall queue.</Label>
          <ul className="mt-3 divide-y divide-line">
            {wrong.map((w) => {
              const q = questions.find((x) => x.id === w.qid)!;
              return (
                <li key={w.qid} className="flex items-center gap-4 py-2.5 text-[14px]">
                  <span className="t-num w-14 text-[11px] text-ink-4">{TOPIC_BY_ID[q.topic].code}</span>
                  <span className="flex-1 truncate text-ink-2">{q.prompt.replace(/\$/g, "").slice(0, 90)}</span>
                  <Link href={`/field/${q.topic}`} className="t-label hover:text-ink">
                    Lesson
                  </Link>
                </li>
              );
            })}
          </ul>
        </Panel>
      )}
      <div className="mt-8 flex flex-wrap gap-2">
        <button className="btn btn-primary" onClick={onExit}>
          Done
        </button>
        <Link href="/recall" className="btn">
          Go to Recall
        </Link>
      </div>
    </motion.div>
  );
}
