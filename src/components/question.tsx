"use client";

import Link from "next/link";
import { useCan } from "@/lib/entitlements";
import { getCase, getQuestion } from "@/lib/bank";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Question } from "@/content/types";
import { TOPIC_BY_ID } from "@/content/syllabus";
import { parseNumeric } from "@/lib/engine/core";
import { useStore } from "@/lib/store";
import type { PracticeMode } from "@/lib/types";
import { Glyph } from "./glyphs";
import { cx, DiffMark, Tex } from "./ui";
import { useCompanion } from "./shell/overlays";

export type Response = number | number[] | null;

const LETTERS = "ABCDEF";

/** Input surface for a question (no grading). Used by practice and by the exam room. */
export function QuestionInput({
  q,
  value,
  onChange,
  locked,
  reveal,
  numericText,
  onNumericText,
}: {
  q: Question;
  value: Response;
  onChange: (v: Response) => void;
  locked?: boolean;
  reveal?: boolean;
  numericText?: string;
  onNumericText?: (s: string) => void;
}) {
  if (q.type === "numeric") {
    const parsed = numericText ? parseNumeric(numericText, (q.answer as number) < 1 && (q.answer as number) > -1) : null;
    return (
      <div>
        <label className="t-label mb-2 block" htmlFor={`num-${q.id}`}>
          Your answer (number, decimal or fraction)
        </label>
        <div className="flex items-center gap-3">
          <input
            id={`num-${q.id}`}
            inputMode="decimal"
            autoComplete="off"
            disabled={locked}
            value={numericText ?? ""}
            onChange={(e) => {
              onNumericText?.(e.target.value);
              const v = parseNumeric(e.target.value, (q.answer as number) < 1 && (q.answer as number) > -1);
              onChange(v);
            }}
            className={cx("field-input t-num max-w-[240px] !text-[20px]", reveal && (value !== null && Math.abs((value as number) - (q.answer as number)) <= (q.tolerance ?? 0) + 1e-9 ? "!border-teal" : "!border-rust"))}
            placeholder="e.g. 0.25 or 5/14"
          />
          {numericText && parsed === null && <span className="t-label !text-rust">Not a number</span>}
          {reveal && <span className="t-num text-[15px] text-teal">Answer: {String(q.answer)}{q.tolerance ? ` (±${q.tolerance})` : ""}</span>}
        </div>
      </div>
    );
  }
  const multi = q.type === "multi";
  const sel = (i: number) => (multi ? Array.isArray(value) && value.includes(i) : value === i);
  return (
    <div role={multi ? "group" : "radiogroup"} aria-label="Options" className="grid gap-2">
      {multi && <p className="t-label">Select every correct option</p>}
      {q.options!.map((opt, i) => {
        const isAns = multi ? (q.answer as number[]).includes(i) : q.answer === i;
        const chosen = sel(i);
        const state = reveal ? (isAns ? "right" : chosen ? "wrong" : "idle") : chosen ? "chosen" : "idle";
        return (
          <motion.button
            key={i}
            type="button"
            role={multi ? "checkbox" : "radio"}
            aria-checked={chosen}
            disabled={locked}
            onClick={() => {
              if (multi) {
                const cur = Array.isArray(value) ? value : [];
                onChange(cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i].sort());
              } else onChange(i);
            }}
            animate={state === "wrong" ? { x: [0, -5, 5, -3, 3, 0] } : { x: 0 }}
            transition={{ duration: 0.35 }}
            className={cx(
              "group relative flex min-h-[52px] items-center gap-4 border px-4 py-3 text-left transition-colors",
              state === "idle" && "border-line hover:border-line-2 hover:bg-bg-2",
              state === "chosen" && "border-ink-2 bg-bg-2",
              state === "right" && "border-teal bg-teal-dim/40",
              state === "wrong" && "border-rust bg-rust-dim/50",
              locked && state === "idle" && "opacity-60",
            )}
          >
            <span className={cx("t-num flex h-7 w-7 shrink-0 items-center justify-center border text-[12px]", chosen || state === "right" ? "border-ink bg-ink text-bg" : "border-line-2 text-ink-3", state === "right" && "!border-teal !bg-teal")}>
              {LETTERS[i]}
            </span>
            <span className="flex-1 text-[15.5px] text-ink">
              <Tex>{opt}</Tex>
            </span>
            {state === "right" && <DrawnMark kind="check" />}
            {state === "wrong" && <DrawnMark kind="cross" />}
          </motion.button>
        );
      })}
    </div>
  );
}

function DrawnMark({ kind }: { kind: "check" | "cross" }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={kind === "check" ? "var(--teal)" : "var(--rust)"} strokeWidth="2" aria-hidden>
      <motion.path d={kind === "check" ? "M4 12.5l5 5L20 6" : "M6 6l12 12M18 6L6 18"} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35 }} />
    </svg>
  );
}

export function QuestionPrompt({ q, index, total }: { q: Question; index?: number; total?: number }) {
  const t = TOPIC_BY_ID[q.topic];
  const cs = q.caseId ? getCase(q.caseId) : null;
  const code = q.prompt.includes("\n") && /=|for |if |while /.test(q.prompt);
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        {index !== undefined && (
          <span className="t-num text-[12px] text-ink-3">
            {String(index + 1).padStart(2, "0")}
            {total ? <span className="text-ink-4"> / {String(total).padStart(2, "0")}</span> : null}
          </span>
        )}
        <span className="t-label">
          {t.code} · {t.title}
        </span>
        <DiffMark d={q.difficulty} />
      </div>
      {cs && (
        <div className="mb-5 border-l border-line-2 pl-4">
          <p className="t-label mb-1">Case: {cs.title}</p>
          <p className="text-[15px] leading-relaxed text-ink-2">
            <Tex>{cs.context}</Tex>
          </p>
        </div>
      )}
      {code ? (
        <pre className="overflow-x-auto border border-line bg-bg p-4 font-mono text-[13.5px] leading-relaxed text-ink">{q.prompt}</pre>
      ) : (
        <p className="text-[19px] leading-relaxed text-ink md:text-[21px]">
          <Tex>{q.prompt}</Tex>
        </p>
      )}
    </div>
  );
}

/**
 * A full practice interaction: answer, check, see the worked explanation, optionally ask the
 * companion, bookmark, or save the insight as a note. Reports the graded result upward.
 */
export function PracticeCard({ q, mode, index, total, onDone, onNext, nextLabel = "Next" }: { q: Question; mode: PracticeMode; index?: number; total?: number; onDone?: (r: { correct: boolean; xp: number; ms: number }) => void; onNext?: () => void; nextLabel?: string }) {
  const answer = useStore((s) => s.answer);
  const toggleBookmark = useStore((s) => s.toggleBookmark);
  const bookmarked = useStore((s) => s.bookmarks.questions.includes(q.id));
  const saveNote = useStore((s) => s.saveNote);
  const canArchive = useCan("archive");
  const showCompanion = useCompanion((s) => s.show);
  const [value, setValue] = useState<Response>(null);
  const [text, setText] = useState("");
  const [result, setResult] = useState<{ correct: boolean; xp: number } | null>(null);
  const [hint, setHint] = useState(false);
  const [saved, setSaved] = useState(false);
  const start = useRef(0);

  useEffect(() => {
    start.current = Date.now(); // parents remount this card per question via key={q.id}
  }, []);

  const canSubmit = value !== null && !(Array.isArray(value) && value.length === 0);
  const submit = () => {
    if (!canSubmit || result) return;
    const ms = Date.now() - start.current;
    const r = answer(q.id, value, ms, mode, hint);
    setResult(r);
    onDone?.({ ...r, ms });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (e.key === "Enter" && !e.shiftKey && tag !== "TEXTAREA") {
        if (result && onNext) onNext();
        else if (!result && canSubmit) submit();
      }
      if (!result && q.type === "mcq" && tag !== "INPUT" && tag !== "TEXTAREA") {
        const k = "abcdef".indexOf(e.key.toLowerCase());
        if (k >= 0 && k < (q.options?.length ?? 0)) setValue(k);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="panel p-5 md:p-8" data-testid="practice-card">
      <QuestionPrompt q={q} index={index} total={total} />
      <div className="mt-7">
        <QuestionInput q={q} value={value} onChange={setValue} locked={!!result} reveal={!!result} numericText={text} onNumericText={setText} />
      </div>

      <AnimatePresence>
        {hint && !result && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <p className="mt-5 border-l-2 border-amber pl-4 text-[15px] text-ink-2">
              <span className="t-label mr-2 !text-amber">Hint</span>
              <Tex>{q.hint}</Tex>
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-7 flex flex-wrap items-center gap-2">
        {!result ? (
          <>
            <button className="btn btn-primary" onClick={submit} disabled={!canSubmit} data-testid="submit-answer">
              Check answer <kbd className="opacity-60">↵</kbd>
            </button>
            <button className="btn btn-ghost" onClick={() => setHint(true)} disabled={hint}>
              <Glyph name="hint" size={14} /> Hint {hint ? "(XP halved)" : ""}
            </button>
          </>
        ) : (
          onNext && (
            <button className="btn btn-primary" onClick={onNext} data-testid="next-question">
              {nextLabel} <Glyph name="next" size={14} />
            </button>
          )
        )}
        <div className="ml-auto flex gap-1">
          <button className={cx("btn btn-sm btn-ghost", bookmarked && "!text-amber")} onClick={() => toggleBookmark("questions", q.id)} aria-pressed={bookmarked} aria-label={bookmarked ? "Remove bookmark" : "Bookmark question"}>
            <Glyph name="bookmark" size={14} />
          </button>
          <button className="btn btn-sm btn-ghost" onClick={() => showCompanion({ questionId: q.id, topicId: q.topic }, result && !result.correct ? "Why was my answer wrong?" : undefined)} aria-label="Ask the companion about this question" data-cursor="Ask">
            <Glyph name="companion" size={14} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="mt-7 border-t border-line pt-6" data-testid="feedback">
            <div className="flex flex-wrap items-baseline gap-4">
              <p className={cx("t-display text-[34px]", result.correct ? "text-teal" : "text-rust")}>{result.correct ? "Correct." : "Not quite."}</p>
              {result.xp > 0 && <p className="t-num text-[14px] text-amber">+{result.xp} XP</p>}
              {result.correct && result.xp === 0 && <p className="t-label">Already solved. No repeat XP; it still counts toward mastery.</p>}
              {!result.correct && <p className="t-label">Scheduled for revision in 10 minutes.</p>}
            </div>
            <div className="mt-4 text-[16px] leading-relaxed text-ink-2">
              <span className="t-label mr-2">Explanation</span>
              <Tex>{q.explanation}</Tex>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {canArchive ? (
                <button
                  className="chip min-h-[36px]"
                  disabled={saved}
                  onClick={() => {
                    saveNote({ kind: "note", title: `Insight: ${TOPIC_BY_ID[q.topic].title}`, body: `${q.prompt}\n\n${q.explanation}`, topicId: q.topic });
                    setSaved(true);
                  }}
                >
                  {saved ? "Saved to Archive" : "Save insight to Archive"}
                </button>
              ) : (
                <Link href="/pricing?plan=pro" className="chip min-h-[36px]">
                  Save insight <span className="!text-amber">Pro</span>
                </Link>
              )}
              {!result.correct && (
                <button className="chip" onClick={() => showCompanion({ questionId: q.id, topicId: q.topic, wrongResponse: JSON.stringify(value) }, "Why was my answer wrong?")}>
                  Explain my mistake
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
