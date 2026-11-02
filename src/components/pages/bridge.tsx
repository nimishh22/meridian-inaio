"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { motion } from "motion/react";
import { useStore } from "@/lib/store";
import { activeDays, dueCards, levelInfo, retention, streakInfo, totalXp, weekActivity, TIERS, xpToday } from "@/lib/engine/core";
import { isUnlocked, missionProgress, nextLesson, recommendation, topicSnapshot, UNLOCKS } from "@/lib/engine/analysis";
import { addDays, dayKey, daysBetween, parseDay } from "@/lib/engine/util";
import { EXAM_FACTS, TOPIC_BY_ID } from "@/content/syllabus";
import { FieldMap } from "../field-map";
import { Glyph } from "../glyphs";
import { cx, DiffMark, Label, Meter, Panel } from "../ui";

export function Bridge() {
  const s = useStore();
  const ensure = useStore((x) => x.ensureMissions);
  const claim = useStore((x) => x.claimMission);
  useEffect(() => {
    ensure();
  }, [ensure]);

  const today = dayKey();
  const snaps = useMemo(() => topicSnapshot(s), [s]);
  const rec = recommendation(s);
  const nl = nextLesson(s);
  const xp = totalXp(s);
  const lv = levelInfo(xp);
  const days = activeDays(s.xp, s.attempts);
  const st = streakInfo(days, today);
  const week = weekActivity(days, today);
  const due = dueCards(s.srs).length;
  const toExam = daysBetween(today, s.profile.examDate);
  const weakest = snaps.filter((x) => x.attempts >= 3).sort((a, b) => a.mastery - b.mastery)[0];
  const missions = s.missions?.date === today ? s.missions.list : [];
  const showRetention = isUnlocked(s, "overlay-retention");
  const ret = useMemo(() => {
    if (!showRetention) return undefined;
    const by: Record<string, number[]> = {};
    Object.entries(s.srs).forEach(([qid, c]) => {
      const t = qid.split("-")[0];
      const topic = s.attempts.find((a) => a.qid === qid)?.topic ?? t;
      (by[topic] ??= []).push(retention(c));
    });
    return Object.fromEntries(Object.entries(by).map(([k, v]) => [k, v.reduce((a, b) => a + b, 0) / v.length]));
  }, [s.srs, s.attempts, showRetention]);
  const nextUnlock = UNLOCKS.find((u) => u.level > lv.level);
  const dateLabel = parseDay(today).toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short" });

  return (
    <div className="pt-6 md:pt-10">
      {/* --------------------------- briefing headline --------------------------- */}
      <section className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="t-label mb-5 flex flex-wrap items-center gap-3">
            <span className="text-ink-2">01</span>
            <span className="h-px w-8 bg-line-2" />
            Bridge · {dateLabel} · {toExam > 0 ? `T-${toExam} days` : "Exam day passed"}
          </p>
          <h1 className="t-display max-w-4xl text-[40px] sm:text-[56px] md:text-[76px]">
            Good to see you, {s.profile.handle}. <em>{rec.title}.</em>
          </h1>
          <p className="t-body mt-4 text-[17px]">{rec.detail}</p>
          <div className="mt-7 flex flex-wrap gap-2">
            <Link href={rec.href} className="btn btn-primary" data-testid="primary-action">
              Proceed <Glyph name="next" size={14} />
            </Link>
            {rec.kind !== "lesson" && nl && (
              <Link href={`/field/${nl.id}`} className="btn">
                Next lesson: {nl.code}
              </Link>
            )}
            <Link href="/drill?mode=mixed" className="btn btn-ghost">
              Mixed drill
            </Link>
          </div>
        </div>
        <div className="flex gap-8 md:pb-2">
          <ReadoutNum label="Level" value={lv.level} sub={lv.rank.name} />
          <ReadoutNum label="Streak" value={st.current} sub={st.atRisk && st.current > 0 ? "Study today to hold it" : "days"} tone={st.atRisk && st.current > 0 ? "amber" : undefined} />
          <ReadoutNum label="Today" value={xpToday(s)} sub="XP" />
        </div>
      </section>

      {/* --------------------------- main composition --------------------------- */}
      <section className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <Panel className="relative overflow-hidden p-3 md:p-6" ticks>
          <div className="flex flex-wrap items-center justify-between gap-3 px-2 pb-2">
            <Label>The Field · 32 stations</Label>
            <div className="flex flex-wrap items-center gap-4">
              <Legend swatch={<span className="block h-2 w-2 rounded-full bg-ink" />} label="Lesson done" />
              <Legend swatch={<span className="block h-[2px] w-4 bg-teal" />} label="Mastery arc" />
              <Legend swatch={<span className="block h-2 w-2 border border-amber" />} label="Next" />
              {ret && <Legend swatch={<span className="block h-2 w-2 rounded-full bg-teal/40" />} label="Retention" />}
            </div>
          </div>
          <FieldMap snaps={snaps} next={nl?.id} retention={ret} compact />
          <Link href="/field" className="t-label absolute bottom-4 right-5 hover:text-ink">
            Open full map →
          </Link>
        </Panel>

        <div className="grid content-start gap-6">
          {/* missions */}
          <Panel className="p-5 md:p-6">
            <div className="mb-4 flex items-baseline justify-between">
              <Label>Today&apos;s directives</Label>
              <span className="t-label">{missions.filter((m) => m.claimedAt).length}/3 complete</span>
            </div>
            <ol className="divide-y divide-line">
              {missions.map((m, i) => {
                const p = Math.min(m.target, missionProgress(s, m, today));
                const done = p >= m.target;
                return (
                  <motion.li key={m.id} className="py-4" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }} data-testid="mission">
                    <div className="flex items-start gap-4">
                      <span className="t-num mt-1 text-[11px] text-ink-4">0{i + 1}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-3">
                          <p className={cx("text-[16px]", m.claimedAt ? "text-ink-3 line-through" : "text-ink")}>{m.title}</p>
                          <span className="t-label">~{m.minutes} min</span>
                          <DiffMark d={m.difficulty} />
                        </div>
                        <p className="mt-0.5 text-[14px] text-ink-3">{m.detail}</p>
                        <div className="mt-3 flex items-center gap-3">
                          <Meter value={p / m.target} cells={Math.min(12, Math.max(4, m.target * 2))} tone={done ? "teal" : "ink"} className="max-w-[160px] flex-1" label={`${m.title} progress`} />
                          <span className="t-num text-[11px] text-ink-3">
                            {p}/{m.target}
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="t-num text-[13px] text-amber">+{m.reward}</p>
                        {m.claimedAt ? (
                          <span className="t-label !text-teal">Claimed</span>
                        ) : done ? (
                          <button className="btn btn-sm btn-primary mt-1" onClick={() => claim(m.id)} data-testid="claim-mission">
                            Claim
                          </button>
                        ) : (
                          <Link href={m.href} className="t-label mt-1 inline-block hover:text-ink">
                            Go →
                          </Link>
                        )}
                      </div>
                    </div>
                  </motion.li>
                );
              })}
              {!missions.length && <li className="skeleton h-40" />}
            </ol>
          </Panel>

          {/* progress readout */}
          <Panel className="grid gap-6 p-5 sm:grid-cols-2 md:p-6">
            <div>
              <Label>Clearance</Label>
              <p className="t-num mt-2 text-[28px] leading-none">
                LV {lv.level} <span className="text-[13px] text-ink-3">{lv.rank.name}</span>
              </p>
              <Meter value={lv.progress} className="mt-3" tone="amber" label="Level progress" />
              <p className="t-label mt-2">
                {lv.into}/{lv.span} XP to level {lv.level + 1}
              </p>
            </div>
            <div>
              <Label>This week</Label>
              <div className="mt-3 flex gap-1.5">
                {week.map((d) => (
                  <div key={d.day} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className={cx("block h-8 w-full border", d.active ? "border-teal bg-teal" : d.future ? "border-dashed border-line" : "border-line")} title={d.day} />
                    <span className="font-mono text-[9px] text-ink-4">{"MTWTFSS"[week.indexOf(d)]}</span>
                  </div>
                ))}
              </div>
              <p className="t-label mt-2">
                {week.filter((d) => d.active).length}/{s.profile.weeklyDaysTarget} target days · best streak {st.best}
              </p>
            </div>
          </Panel>

          {/* weakest + milestones */}
          <div className="grid gap-6 sm:grid-cols-2">
            <Panel className="p-5">
              <Label>Weakest station</Label>
              {weakest ? (
                <>
                  <p className="mt-2 text-[17px]">{weakest.topic.title}</p>
                  <p className="t-label mt-1">
                    {weakest.topic.code} · {TIERS[weakest.tier]} · {Math.round(weakest.mastery * 100)}%
                  </p>
                  <Link href={`/drill?topic=${weakest.topic.id}`} className="btn btn-sm mt-4">
                    Reinforce
                  </Link>
                </>
              ) : (
                <p className="mt-2 text-[14px] text-ink-3">Answer three questions on any station and your weakest one appears here.</p>
              )}
            </Panel>
            <Panel className="p-5">
              <Label>Recall queue</Label>
              <p className="t-num mt-2 text-[34px] leading-none">{due}</p>
              <p className="t-label mt-1">items due now</p>
              <Link href="/recall" className="btn btn-sm mt-4" aria-disabled={!due}>
                Review
              </Link>
            </Panel>
          </div>
        </div>
      </section>

      {/* --------------------------- milestones strip --------------------------- */}
      <section className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <Panel className="p-5 md:p-6">
          <Label>Exam milestones</Label>
          <Milestones toExam={toExam} examDate={s.profile.examDate} lessons={Object.keys(s.lessons).length} mocks={s.mocks.length} />
        </Panel>
        <Panel className="flex items-center gap-5 p-5 md:p-6">
          <Glyph name="lock" size={22} className="shrink-0 text-ink-3" />
          <div className="flex-1">
            <Label>Next unlock</Label>
            {nextUnlock ? (
              <p className="mt-1 text-[15px]">
                {nextUnlock.label} at level {nextUnlock.level}
                <span className="text-ink-3"> · {xpNeeded(nextUnlock.level, xp)} XP away</span>
              </p>
            ) : (
              <p className="mt-1 text-[15px]">Everything cosmetic is unlocked.</p>
            )}
            <p className="t-label mt-1">{s.mocks.length ? "Targeted Practice is online" : "Targeted Practice unlocks after your first mock"}</p>
          </div>
          <Link href="/operator" className="t-label hover:text-ink">
            Profile →
          </Link>
        </Panel>
      </section>
    </div>
  );
}

const xpNeeded = (level: number, xp: number) => Math.max(0, 50 * level * (level - 1) - xp);

function ReadoutNum({ label, value, sub, tone }: { label: string; value: number; sub: string; tone?: "amber" }) {
  return (
    <div>
      <Label>{label}</Label>
      <p className={cx("t-num mt-1 text-[44px] leading-none", tone === "amber" && "text-amber")}>{value}</p>
      <p className="t-label mt-1 max-w-[120px]">{sub}</p>
    </div>
  );
}

function Legend({ swatch, label }: { swatch: React.ReactNode; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      {swatch}
      <span className="t-label !text-[9.5px]">{label}</span>
    </span>
  );
}

function Milestones({ toExam, examDate, lessons, mocks }: { toExam: number; examDate: string; lessons: number; mocks: number }) {
  const marks = [
    { at: Math.max(0, toExam - 42), label: "All lessons surveyed", done: lessons >= 32 },
    { at: Math.max(0, toExam - 28), label: "First full mock", done: mocks >= 1 },
    { at: Math.max(0, toExam - 14), label: "Targeted repair phase", done: false },
    { at: Math.max(0, toExam - 3), label: "Light review only", done: false },
    { at: toExam, label: `Stage 1 · ${examDate === EXAM_FACTS.stage1Date ? "13 Dec, 10:00" : examDate}`, done: toExam < 0 },
  ];
  const span = Math.max(1, toExam);
  return (
    <div className="mt-6">
      <div className="relative h-px bg-line-2">
        <span className="absolute -top-1 left-0 h-2 w-2 bg-amber" title="Today" />
        {marks.map((m) => (
          <span key={m.label} className={cx("absolute -top-[5px] h-[11px] w-px", m.done ? "bg-teal" : "bg-ink-3")} style={{ left: `${Math.min(100, (m.at / span) * 100)}%` }} />
        ))}
      </div>
      <ol className="mt-5 grid gap-x-6 gap-y-2 sm:grid-cols-5">
        {marks.map((m) => (
          <li key={m.label}>
            <p className="t-num text-[12px] text-ink-3">{m.at <= 0 ? "now" : addDaysLabel(m.at)}</p>
            <p className={cx("text-[13.5px]", m.done ? "text-teal" : "text-ink-2")}>{m.label}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function addDaysLabel(n: number) {
  return parseDay(addDays(dayKey(), n)).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

export { TOPIC_BY_ID };
