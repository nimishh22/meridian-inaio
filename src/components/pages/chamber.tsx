"use client";

import { casesFor, freeQuestions, getQuestion, remember } from "@/lib/bank";
import { useTier } from "@/lib/entitlements";
import { FREE_LIMITS } from "@/lib/plans";
import { buildMock } from "@/lib/engine/analysis";
import { UpgradeCard } from "../billing/upgrade";
import { DebriefPanel } from "../billing/debrief";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { REFERENCES } from "@/content/references";
import { EXAM_FACTS, TOPIC_BY_ID } from "@/content/syllabus";
import { useStore } from "@/lib/store";
import type { MockResult } from "@/lib/types";
import { Hydrated } from "../gate";
import { Glyph } from "../glyphs";
import { QuestionInput, QuestionPrompt, type Response } from "../question";
import { cx, DIFF_LABEL, Empty, Label, Meter, PageHead, Panel, Tex } from "../ui";

/* ================================================= hub ================================================= */

export function ChamberHub() {
  return (
    <Hydrated>
      <Hub />
    </Hydrated>
  );
}

function Hub() {
  const router = useRouter();
  const s = useStore();
  const start = useStore((x) => x.startMock);
  const logExternal = useStore((x) => x.logExternal);
  const paper = REFERENCES.find((r) => r.id === "ref-2026-stage1")!;
  const [ext, setExt] = useState({ score: "", max: "", note: "" });

  const tier = useTier();
  const paid = tier !== "free";
  const freeUsed = s.mocks.length >= FREE_LIMITS.shortMocksTotal;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const begin = async (kind: "full" | "short") => {
    setErr(null);
    if (!paid) {
      // The one free short paper is built on-device from the free bank.
      if (kind === "full" || freeUsed) return;
      // eslint-disable-next-line react-hooks/purity -- runs in a click handler, not during render
      start(buildMock("short", (Date.now() & 0x7fffffff) >>> 0, new Set(), freeQuestions(), casesFor("free")));
      router.push("/chamber/live");
      return;
    }
    setBusy(true);
    try {
      const used = s.mocks.flatMap((m) => m.paper.sections.flatMap((x) => x.items.map((i) => i.qid)));
      const r = await fetch("/api/mock", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind, used }) });
      if (!r.ok) {
        setErr(r.status === 401 ? "Your session expired. Sign in again to load paid papers." : r.status === 403 ? "Your current plan does not include this paper." : "Could not build a paper right now. Check your connection and try again.");
        return;
      }
      const d = await r.json();
      remember(d.questions, d.cases);
      start(d.paper);
      router.push("/chamber/live");
    } catch {
      setErr("You appear to be offline. Paid papers are assembled on the server; try again when connected.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHead index="05" kicker="Chamber · Mock examinations" title={<>The Chamber.</>}>
        Timed papers under exam conditions: one clock, free navigation, flags, autosave, and automatic submission when time runs out.
      </PageHead>

      {err && (
        <p role="alert" className="mb-6 border-l-2 border-rust pl-3 text-[14px] text-rust">
          {err}
        </p>
      )}
      {s.activeMock && (
        <Panel className="mb-8 flex flex-wrap items-center gap-4 border-amber p-5">
          <Glyph name="timer" size={20} className="text-amber" />
          <p className="flex-1 text-[15px]">A {s.activeMock.paper.kind} mock is in progress. Your answers were autosaved and the clock kept running.</p>
          <Link href="/chamber/live" className="btn btn-primary">
            Resume
          </Link>
        </Panel>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.9fr)]">
        {(
          [
            { kind: "full", title: "Full paper", time: "120 minutes", body: "16 standalone problems and 3 case-study sets. Mirrors the 2-hour Stage 1 window.", pts: "Practice scoring: 3 points per standalone problem, 1 to 3 per case part by difficulty." },
            { kind: "short", title: "Short paper", time: "45 minutes", body: "8 standalone problems and 1 case-study set. For weekday practice.", pts: "Same scoring rules, smaller paper." },
          ] as const
        ).map((p) => (
          <Panel key={p.kind} className="flex flex-col p-6 md:p-8" ticks>
            <Label>{p.time}</Label>
            <h2 className="t-display mt-3 text-[44px]">{p.title}</h2>
            <p className="mt-3 text-[15px] text-ink-2">{p.body}</p>
            <p className="t-label mt-4">{p.pts}</p>
            <div className="mt-auto pt-8">
              {!paid && (p.kind === "full" || freeUsed) ? (
                <UpgradeCard feature="mock-unlimited" compact title={p.kind === "full" ? "Full papers are part of Navigator" : "Your free short paper is used"}>
                  Unlimited full and short mocks with complete reports.
                </UpgradeCard>
              ) : (
                <button className="btn btn-primary min-h-[44px]" onClick={() => begin(p.kind)} disabled={!!s.activeMock || busy} data-testid={`start-${p.kind}`}>
                  {busy ? "Assembling paper…" : !paid ? "Sit your free paper" : "Enter the Chamber"}
                </button>
              )}
            </div>
          </Panel>
        ))}
        <Panel className="p-6">
          <Label>What is official</Label>
          <ul className="mt-3 space-y-2 text-[14px] text-ink-2">
            <li>Date: 13 December 2026, {EXAM_FACTS.stage1Window}</li>
            <li>Duration: 2 hours</li>
            <li>{EXAM_FACTS.mode}</li>
          </ul>
          <Label className="mt-6">Not yet published</Label>
          <ul className="mt-3 space-y-2 text-[13.5px] text-ink-3">
            {EXAM_FACTS.unconfirmed.map((u) => (
              <li key={u}>{u}</li>
            ))}
          </ul>
          <a href={EXAM_FACTS.source} target="_blank" rel="noreferrer" className="t-label mt-4 inline-block hover:text-ink">
            Source: inaio.in →
          </a>
        </Panel>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Panel className="p-5 md:p-6">
          <Label>Mock history</Label>
          {s.mocks.length ? (
            <ul className="mt-3 divide-y divide-line">
              {[...s.mocks].reverse().map((m) => (
                <li key={m.id}>
                  <Link href={`/chamber/report?id=${m.id}`} className="grid grid-cols-[1fr_auto_auto] items-center gap-4 py-3 hover:bg-bg-2">
                    <span>
                      <span className="block text-[15px]">{m.kind === "full" ? "Full paper" : "Short paper"}</span>
                      <span className="t-label">
                        {new Date(m.submittedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                        {m.auto ? " · auto-submitted" : ""}
                      </span>
                    </span>
                    <span className="t-num text-[13px] text-ink-3">
                      {m.score}/{m.max}
                    </span>
                    <span className="t-num w-14 text-right text-[22px]">{Math.round((m.score / m.max) * 100)}%</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4">
              <Empty title="No papers sat yet.">Your first mock unlocks Targeted Practice, which rebuilds your drills around what the paper revealed.</Empty>
            </div>
          )}
        </Panel>

        <Panel className="p-5 md:p-6">
          <Label>Authentic past paper</Label>
          <p className="mt-2 text-[16px]">{paper.title}</p>
          <p className="mt-2 text-[14px] text-ink-3">{paper.notes}</p>
          <a href={paper.url} target="_blank" rel="noreferrer" className="btn btn-sm mt-4">
            Open official PDF <Glyph name="link" size={13} />
          </a>
          <form
            className="mt-6 border-t border-line pt-5"
            onSubmit={(e) => {
              e.preventDefault();
              const sc = Number(ext.score),
                mx = Number(ext.max);
              if (!(mx > 0) || sc < 0 || sc > mx) return;
              logExternal(paper.id, sc, mx, ext.note.slice(0, 500));
              setExt({ score: "", max: "", note: "" });
            }}
          >
            <Label>Log your paper score</Label>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <input className="field-input" inputMode="decimal" placeholder="Score" value={ext.score} onChange={(e) => setExt({ ...ext, score: e.target.value })} aria-label="Score" />
              <input className="field-input" inputMode="decimal" placeholder="Out of" value={ext.max} onChange={(e) => setExt({ ...ext, max: e.target.value })} aria-label="Maximum" />
            </div>
            <input className="field-input mt-2" placeholder="Note (optional)" value={ext.note} onChange={(e) => setExt({ ...ext, note: e.target.value })} aria-label="Note" />
            <button className="btn btn-sm mt-3">Log score</button>
            {s.external.length > 0 && (
              <ul className="mt-4 space-y-1">
                {s.external.map((x) => (
                  <li key={x.id} className="t-num text-[12px] text-ink-3">
                    {new Date(x.at).toLocaleDateString("en-IN")} · {x.score}/{x.max} {x.note && `· ${x.note}`}
                  </li>
                ))}
              </ul>
            )}
          </form>
        </Panel>
      </div>
    </div>
  );
}

/* ================================================= live exam ================================================= */

export function ChamberLive() {
  return (
    <Hydrated>
      <Live />
    </Hydrated>
  );
}

function Live() {
  const router = useRouter();
  const am = useStore((s) => s.activeMock);
  const answerQ = useStore((s) => s.mockAnswer);
  const flag = useStore((s) => s.mockFlag);
  const goto = useStore((s) => s.mockGoto);
  const submitMock = useStore((s) => s.submitMock);
  const [now, setNow] = useState(() => Date.now());
  const [confirm, setConfirm] = useState(false);
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [warn, setWarn] = useState<string | null>(null);
  const enteredAt = useRef(0);
  const submitted = useRef(false);

  const order = useMemo(() => am?.paper.sections.flatMap((s) => s.items.map((i) => ({ ...i, section: s.id }))) ?? [], [am?.paper]);
  const endAt = am ? new Date(am.startedAt).getTime() + am.paper.durationMin * 60_000 : 0;
  const left = Math.max(0, Math.floor((endAt - now) / 1000));

  const doSubmit = useCallback(
    (auto: boolean) => {
      if (submitted.current) return;
      submitted.current = true;
      const r = submitMock(auto);
      if (r) router.replace(`/chamber/report?id=${r.id}${auto ? "&auto=1" : ""}`);
    },
    [submitMock, router],
  );

  const currentQ = am?.current;
  useEffect(() => {
    enteredAt.current = Date.now();
  }, [currentQ]);

  useEffect(() => {
    if (!am) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [am]);

  useEffect(() => {
    if (!am) return;
    if (left <= 0) doSubmit(true);
    else if (left === 600) setWarn("10 minutes remaining");
    else if (left === 60) setWarn("1 minute remaining. The paper submits automatically.");
  }, [left, am, doSubmit]);

  useEffect(() => {
    if (!warn) return;
    const t = setTimeout(() => setWarn(null), 5000);
    return () => clearTimeout(t);
  }, [warn]);

  useEffect(() => {
    const before = (e: BeforeUnloadEvent) => {
      if (am && !submitted.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", before);
    return () => window.removeEventListener("beforeunload", before);
  }, [am]);

  if (!am)
    return (
      <div className="mx-auto max-w-xl px-6 pt-24">
        <Empty title="No paper in progress." action={<Link href="/chamber" className="btn btn-primary">Back to the Chamber</Link>} />
      </div>
    );

  const idx = order.findIndex((o) => o.qid === am.current);
  const cur = order[idx];
  const q = getQuestion(cur.qid)!;
  const a = am.answers[cur.qid];
  const answered = order.filter((o) => am.answers[o.qid]?.response != null).length;
  const flagged = order.filter((o) => am.answers[o.qid]?.flagged).length;
  const go = (k: number) => {
    if (k < 0 || k >= order.length) return;
    goto(order[k].qid, Date.now() - enteredAt.current);
  };
  const setVal = (v: Response) => answerQ(cur.qid, v);
  const sec = am.paper.sections.find((s) => s.id === cur.section)!;

  return (
    <div className="min-h-[100svh]" data-testid="exam-room">
      <header className="sticky top-0 z-30 border-b border-line bg-bg">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-4 px-4 md:px-8">
          <span className="t-label hidden sm:inline">Chamber · {am.paper.kind} paper</span>
          <span className="t-label !text-ink">{sec.title}</span>
          <div className="ml-auto flex items-center gap-5">
            <span className="t-label hidden md:inline">
              {answered}/{order.length} answered · {flagged} flagged · autosaved
            </span>
            <span className={cx("t-num flex items-center gap-2 text-[22px]", left < 300 ? "text-rust" : "text-ink")} role="timer" aria-live="off" data-testid="exam-timer">
              <Glyph name="timer" size={16} />
              {String(Math.floor(left / 3600)).padStart(1, "0")}:{String(Math.floor((left % 3600) / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}
            </span>
            <button className="btn btn-sm btn-primary" onClick={() => setConfirm(true)} data-testid="open-submit">
              Submit
            </button>
          </div>
        </div>
        <div className="h-px bg-line">
          <div className="h-px bg-amber transition-[width] duration-500" style={{ width: `${100 - (left / (am.paper.durationMin * 60)) * 100}%` }} />
        </div>
      </header>

      <AnimatePresence>
        {warn && (
          <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className="fixed left-1/2 top-20 z-40 -translate-x-1/2 border border-amber bg-bg-1 px-4 py-2" role="alert">
            <span className="t-label !text-amber">{warn}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto grid max-w-[1400px] gap-8 px-4 py-8 md:px-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          <div className="panel p-5 md:p-8">
            <QuestionPrompt q={q} index={idx} total={order.length} />
            <p className="t-label mt-3">{cur.points} {cur.points === 1 ? "point" : "points"}</p>
            <div className="mt-7">
              <QuestionInput q={q} value={a?.response ?? null} onChange={setVal} numericText={texts[cur.qid] ?? (typeof a?.response === "number" && q.type === "numeric" ? String(a.response) : "")} onNumericText={(v) => setTexts((x) => ({ ...x, [cur.qid]: v }))} />
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-line pt-6">
              <button className="btn" onClick={() => go(idx - 1)} disabled={idx === 0}>
                <Glyph name="prev" size={14} /> Previous
              </button>
              <button className={cx("btn", a?.flagged && "!border-amber !text-amber")} onClick={() => flag(cur.qid)} aria-pressed={!!a?.flagged} data-testid="flag">
                <Glyph name="flag" size={14} /> {a?.flagged ? "Flagged" : "Mark for review"}
              </button>
              {a?.response != null && (
                <button className="btn btn-ghost" onClick={() => setVal(null)}>
                  Clear
                </button>
              )}
              <button className="btn btn-primary ml-auto" onClick={() => (idx + 1 < order.length ? go(idx + 1) : setConfirm(true))} data-testid="exam-next">
                {idx + 1 < order.length ? "Next" : "Review and submit"} <Glyph name="next" size={14} />
              </button>
            </div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Label>Navigator</Label>
          {am.paper.sections.map((s) => (
            <div key={s.id} className="mt-4">
              <p className="t-label mb-2">{s.id}</p>
              <div className="grid grid-cols-8 gap-1.5">
                {s.items.map((it) => {
                  const k = order.findIndex((o) => o.qid === it.qid);
                  const an = am.answers[it.qid];
                  return (
                    <button
                      key={it.qid}
                      onClick={() => go(k)}
                      aria-label={`Question ${k + 1}${an?.response != null ? ", answered" : ""}${an?.flagged ? ", flagged" : ""}`}
                      aria-current={k === idx}
                      className={cx(
                        "t-num relative flex aspect-square items-center justify-center border text-[11px]",
                        k === idx ? "border-ink bg-ink text-bg" : an?.response != null ? "border-teal text-teal" : an?.visited ? "border-line-2 text-ink-3" : "border-line text-ink-4",
                      )}
                    >
                      {k + 1}
                      {an?.flagged && <span className="absolute right-0.5 top-0.5 h-1.5 w-1.5 bg-amber" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="mt-6 space-y-1.5">
            {[
              ["border-teal", "Answered"],
              ["border-line-2", "Visited"],
              ["bg-amber", "Flagged"],
            ].map(([c, l]) => (
              <p key={l} className="flex items-center gap-2">
                <span className={cx("h-2.5 w-2.5 border", c)} />
                <span className="t-label">{l}</span>
              </p>
            ))}
          </div>
        </aside>
      </div>

      <AnimatePresence>
        {confirm && (
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-bg/85 px-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div role="dialog" aria-modal="true" aria-label="Submit paper" initial={{ scale: 0.97 }} animate={{ scale: 1 }} className="panel w-full max-w-md p-6">
              <p className="t-display text-[34px]">Submit the paper?</p>
              <p className="mt-3 text-[15px] text-ink-2">
                {answered} of {order.length} answered. {order.length - answered} unanswered. {flagged} flagged for review.
              </p>
              <div className="mt-6 flex gap-2">
                <button className="btn btn-primary" onClick={() => doSubmit(false)} data-testid="confirm-submit">
                  Submit now
                </button>
                <button className="btn" onClick={() => setConfirm(false)}>
                  Keep working
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ================================================= report ================================================= */

export function ChamberReport() {
  return (
    <Hydrated>
      <Report />
    </Hydrated>
  );
}

function Report() {
  const params = useSearchParams();
  const id = params.get("id");
  const m = useStore((s) => s.mocks.find((x) => x.id === id));
  const firstMock = useStore((s) => s.mocks[0]?.id === id);
  if (!m) return <Empty title="Report not found." action={<Link href="/chamber" className="btn">Back</Link>} />;
  return <ReportBody m={m} firstMock={firstMock} />;
}

function ReportBody({ m, firstMock }: { m: MockResult; firstMock: boolean }) {
  const paid = useTier() !== "free";
  // Items whose content is not on this device (e.g. after a plan change on a new device) are omitted.
  const items = m.paper.sections.flatMap((s) => s.items).filter((it) => getQuestion(it.qid));
  const pct = Math.round((m.score / m.max) * 100);
  const byTopic: Record<string, { c: number; n: number }> = {};
  const byDiff: Record<number, { c: number; n: number }> = {};
  items.forEach((it) => {
    const q = getQuestion(it.qid)!;
    (byTopic[q.topic] ??= { c: 0, n: 0 }).n++;
    (byDiff[q.difficulty] ??= { c: 0, n: 0 }).n++;
    if (m.correct[it.qid]) {
      byTopic[q.topic].c++;
      byDiff[q.difficulty].c++;
    }
  });
  const unanswered = items.filter((it) => m.answers[it.qid]?.response == null).length;
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div data-testid="mock-report">
      <PageHead index="05" kicker={`Chamber · ${m.kind} paper report`} title={<>{pct}% <em>{pct >= 70 ? "Strong paper." : pct >= 45 ? "Solid base." : "Now we know."}</em></>}>
        {m.auto ? "Time ran out and the paper was submitted automatically. " : ""}
        Scored {m.score} of {m.max} practice points in {Math.floor(m.usedSec / 60)} min {m.usedSec % 60}s. {unanswered} left unanswered.
      </PageHead>

      {firstMock && !paid && (
        <UpgradeCard feature="targeted" title="Turn this paper into a repair plan" className="mb-8">
          Targeted Practice reads this paper and builds drills around your weakest stations. It is part of Navigator, together with unlimited mocks.
        </UpgradeCard>
      )}
      {firstMock && paid && (
        <Panel className="mb-8 flex flex-wrap items-center gap-4 border-amber p-5">
          <Glyph name="signal" size={20} className="text-amber" />
          <p className="flex-1 text-[15px]">Targeted Practice is now online. It reads this paper and builds drills around your weakest stations.</p>
          <Link href="/drill?mode=targeted" className="btn btn-primary">
            Open Targeted Practice
          </Link>
        </Panel>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Panel className="p-5 md:p-6">
          <Label>By station</Label>
          <ul className="mt-3 divide-y divide-line">
            {Object.entries(byTopic)
              .sort(([, a], [, b]) => a.c / a.n - b.c / b.n)
              .map(([t, v]) => (
                <li key={t} className="grid grid-cols-[56px_1fr_120px_40px] items-center gap-3 py-2.5">
                  <span className="t-num text-[11px] text-ink-4">{TOPIC_BY_ID[t].code}</span>
                  <Link href={`/drill?topic=${t}`} className="truncate text-[14px] hover:underline">
                    {TOPIC_BY_ID[t].title}
                  </Link>
                  <Meter value={v.c / v.n} cells={8} tone={v.c / v.n >= 0.5 ? "teal" : "rust"} />
                  <span className="t-num text-right text-[12px]">
                    {v.c}/{v.n}
                  </span>
                </li>
              ))}
          </ul>
        </Panel>
        <div className="space-y-6">
          <Panel className="p-5 md:p-6">
            <Label>By difficulty</Label>
            <div className="mt-4 grid grid-cols-3 gap-4">
              {[1, 2, 3].map((d) => (
                <div key={d}>
                  <p className="t-label">{DIFF_LABEL[d as 1 | 2 | 3]}</p>
                  <p className="t-num mt-1 text-[24px]">{byDiff[d] ? `${byDiff[d].c}/${byDiff[d].n}` : "–"}</p>
                </div>
              ))}
            </div>
          </Panel>
          <Panel className="p-5 md:p-6">
            <Label>By section</Label>
            <ul className="mt-3 space-y-2">
              {m.paper.sections.map((s) => {
                const got = s.items.filter((i) => m.correct[i.qid]).reduce((a, i) => a + i.points, 0);
                const max = s.items.reduce((a, i) => a + i.points, 0);
                return (
                  <li key={s.id} className="flex items-center justify-between gap-3 text-[14px]">
                    <span className="truncate text-ink-2">{s.title}</span>
                    <span className="t-num text-[13px]">
                      {got}/{max}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>
      </div>

      <DebriefPanel mock={m} byTopic={byTopic} byDiff={byDiff} unanswered={unanswered} />

      <Panel className="mt-8 p-5 md:p-6">
        <Label>Question review</Label>
        <ol className="mt-3 divide-y divide-line">
          {items.map((it, k) => {
            const q = getQuestion(it.qid)!;
            const a = m.answers[it.qid];
            const ok = m.correct[it.qid];
            return (
              <li key={it.qid}>
                <button className="grid w-full grid-cols-[32px_14px_56px_1fr_auto] items-center gap-3 py-3 text-left" onClick={() => setOpen(open === it.qid ? null : it.qid)} aria-expanded={open === it.qid}>
                  <span className="t-num text-[11px] text-ink-4">{k + 1}</span>
                  <span className={cx("h-2 w-2", a?.response == null ? "border border-ink-4" : ok ? "bg-teal" : "bg-rust")} />
                  <span className="t-num text-[11px] text-ink-4">{TOPIC_BY_ID[q.topic].code}</span>
                  <span className="truncate text-[14px] text-ink-2">{q.prompt.replace(/\$/g, "").slice(0, 100)}</span>
                  <span className="t-label">{Math.round((a?.ms ?? 0) / 1000)}s</span>
                </button>
                {open === it.qid && (
                  <div className="pb-6 pl-12">
                    <QuestionPrompt q={q} />
                    <div className="mt-5">
                      <QuestionInput q={q} value={a?.response ?? null} onChange={() => {}} locked reveal numericText={typeof a?.response === "number" ? String(a.response) : ""} />
                    </div>
                    <p className="mt-4 text-[15px] text-ink-2">
                      <span className="t-label mr-2">Explanation</span>
                      <Tex>{q.explanation}</Tex>
                    </p>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </Panel>
    </div>
  );
}
