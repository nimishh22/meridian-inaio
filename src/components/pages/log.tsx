"use client";

import { useMemo } from "react";
import { SECTORS, TOPICS } from "@/content/syllabus";
import { LESSON_BY_TOPIC } from "@/content/lessons";
import { useStore } from "@/lib/store";
import { activeDays, levelInfo, streakInfo, totalXp, TIERS } from "@/lib/engine/core";
import { topicSnapshot } from "@/lib/engine/analysis";
import { addDays, dayKey, parseDay } from "@/lib/engine/util";
import { Hydrated } from "../gate";
import { cx, Empty, Label, PageHead, Panel, Stat } from "../ui";

export function LogView() {
  return (
    <Hydrated>
      <Inner />
    </Hydrated>
  );
}

function Inner() {
  const s = useStore();
  const xp = totalXp(s);
  const lv = levelInfo(xp);
  const days = activeDays(s.xp, s.attempts);
  const st = streakInfo(days);
  const snaps = topicSnapshot(s);
  const graded = s.attempts.filter((a) => a.mode !== "mock");
  const acc = graded.length ? graded.filter((a) => a.correct).length / graded.length : 0;
  const practiceMin = s.attempts.reduce((a, x) => a + x.ms, 0) / 60000;
  const lessonMin = Object.keys(s.lessons).reduce((a, t) => a + (LESSON_BY_TOPIC[t]?.minutes ?? 0), 0);
  const focusMin = s.focus.filter((f) => f.completed).reduce((a, f) => a + f.minutes, 0);
  const mockMin = s.mocks.reduce((a, m) => a + m.usedSec / 60, 0);

  return (
    <div>
      <PageHead index="06" kicker="Log · Learning statistics" title={<>The Log.</>}>
        Everything here is computed from your recorded activity. Nothing is estimated except retention.
      </PageHead>

      <Panel className="grid grid-cols-2 gap-6 p-6 md:grid-cols-6">
        <Stat label="Level" value={lv.level} note={lv.rank.name} />
        <Stat label="Total XP" value={xp.toLocaleString()} />
        <Stat label="Answers" value={s.attempts.length} note={`${Math.round(acc * 100)}% practice accuracy`} />
        <Stat label="Streak" value={st.current} unit="days" note={`Best ${st.best}`} />
        <Stat label="Time" value={Math.round(practiceMin + lessonMin + focusMin + mockMin)} unit="min" note="lessons, drills, mocks, focus" />
        <Stat label="Mocks" value={s.mocks.length} note={s.mocks.length ? `Best ${Math.max(...s.mocks.map((m) => Math.round((m.score / m.max) * 100)))}%` : "none yet"} />
      </Panel>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] [&>*]:min-w-0">
        <Panel className="p-5 md:p-6">
          <Label>Consistency · last 20 weeks</Label>
          <Heatmap />
        </Panel>
        <Panel className="p-5 md:p-6">
          <Label>Weekly accuracy</Label>
          <AccuracyTrend />
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] [&>*]:min-w-0">
        <Panel className="p-5 md:p-6">
          <Label>Mastery by station</Label>
          <div className="mt-4 space-y-5">
            {(Object.keys(SECTORS) as (keyof typeof SECTORS)[]).map((k) => (
              <div key={k}>
                <p className="t-label mb-2">
                  {SECTORS[k].index} {SECTORS[k].title}
                </p>
                <div className="space-y-1">
                  {snaps
                    .filter((x) => x.topic.sector === k)
                    .map((x) => (
                      <div key={x.topic.id} className="grid grid-cols-[44px_1fr_80px] items-center gap-3">
                        <span className="t-num text-[10.5px] text-ink-4">{x.topic.code}</span>
                        <div className="relative h-3 bg-bg-2" title={`${x.topic.title}: ${Math.round(x.mastery * 100)}%`}>
                          <div className="absolute inset-y-0 left-0 bg-teal transition-[width] duration-700" style={{ width: `${x.mastery * 100}%` }} />
                          {[0.4, 0.65, 0.85].map((g) => (
                            <span key={g} className="absolute inset-y-0 w-px bg-bg" style={{ left: `${g * 100}%` }} />
                          ))}
                        </div>
                        <span className="t-label truncate text-right">{TIERS[x.tier]}</span>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </Panel>
        <div className="space-y-6">
          <Panel className="p-5 md:p-6">
            <Label>Mock exam progress</Label>
            <MockTrend />
          </Panel>
          <Panel className="p-5 md:p-6">
            <Label>Solving speed and revision</Label>
            <SpeedRevision />
          </Panel>
          <Panel className="p-5 md:p-6">
            <Label>XP ledger</Label>
            <ul className="mt-3 max-h-72 divide-y divide-line overflow-y-auto" data-lenis-prevent>
              {[...s.xp].reverse().slice(0, 40).map((e) => (
                <li key={e.id} className="grid grid-cols-[1fr_auto_auto] gap-3 py-2 text-[13px]">
                  <span className="truncate text-ink-2">{e.label}</span>
                  <span className="t-label">{new Date(e.at).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</span>
                  <span className="t-num text-amber">+{e.amount}</span>
                </li>
              ))}
              {!s.xp.length && <li className="py-3 text-[14px] text-ink-3">No XP yet. Every entry here points to a real activity.</li>}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function Heatmap() {
  const xp = useStore((s) => s.xp);
  const attempts = useStore((s) => s.attempts);
  const today = dayKey();
  const perDay = useMemo(() => {
    const m: Record<string, number> = {};
    xp.forEach((e) => (m[dayKey(e.at)] = (m[dayKey(e.at)] ?? 0) + e.amount));
    attempts.forEach((a) => (m[dayKey(a.at)] = (m[dayKey(a.at)] ?? 0) + 0.01));
    return m;
  }, [xp, attempts]);
  const dow = (parseDay(today).getDay() + 6) % 7;
  const start = addDays(today, -(19 * 7 + dow));
  const max = Math.max(1, ...Object.values(perDay));
  const weeks = Array.from({ length: 20 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d)));
  return (
    <div className="mt-4">
      <div className="scroll-x">
        <div className="flex gap-[3px]">
          {weeks.map((wk, w) => (
            <div key={w} className="flex flex-col gap-[3px]">
              {wk.map((d) => {
                const v = perDay[d] ?? 0;
                const lvl = v === 0 ? 0 : Math.min(4, 1 + Math.floor((v / max) * 4));
                return <span key={d} title={`${d}: ${Math.round(v)} XP`} className={cx("h-[14px] w-[14px]", d > today ? "opacity-0" : lvl === 0 ? "bg-bg-2" : "bg-teal")} style={{ opacity: d > today ? 0 : lvl === 0 ? 1 : 0.25 + lvl * 0.19 }} />;
              })}
            </div>
          ))}
        </div>
      </div>
      <p className="t-label mt-3">Each square is a day. Darker means more XP from real activity.</p>
    </div>
  );
}

function LineChart({ points, max = 1, fmt, empty }: { points: { label: string; v: number }[]; max?: number; fmt: (v: number) => string; empty: string }) {
  if (points.length < 2)
    return (
      <div className="mt-4">
        <Empty title="Not enough data.">{empty}</Empty>
      </div>
    );
  const W = 420,
    H = 160,
    P = 24;
  const x = (i: number) => P + (i / (points.length - 1)) * (W - 2 * P);
  const y = (v: number) => H - P - (v / max) * (H - 2 * P);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full" role="img" aria-label="Trend chart">
      {[0, 0.5, 1].map((g) => (
        <g key={g}>
          <line x1={P} x2={W - P} y1={y(g * max)} y2={y(g * max)} stroke="var(--line)" />
          <text x={W - P + 4} y={y(g * max) + 3} fontSize="9" fontFamily="var(--font-mono)" fill="var(--ink-4)">
            {fmt(g * max)}
          </text>
        </g>
      ))}
      <polyline points={points.map((p, i) => `${x(i)},${y(p.v)}`).join(" ")} fill="none" stroke="var(--teal)" strokeWidth="1.75" />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(p.v)} r="3" fill="var(--bg)" stroke="var(--teal)" strokeWidth="1.5">
            <title>
              {p.label}: {fmt(p.v)}
            </title>
          </circle>
          {(i === 0 || i === points.length - 1) && (
            <text x={x(i)} y={H - 6} textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fill="var(--ink-4)">
              {p.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

function AccuracyTrend() {
  const attempts = useStore((s) => s.attempts);
  const pts = useMemo(() => {
    const wk: Record<string, { c: number; n: number }> = {};
    attempts.forEach((a) => {
      const d = parseDay(dayKey(a.at));
      const monday = addDays(dayKey(d), -((d.getDay() + 6) % 7));
      (wk[monday] ??= { c: 0, n: 0 }).n++;
      if (a.correct) wk[monday].c++;
    });
    return Object.keys(wk)
      .sort()
      .slice(-12)
      .map((k) => ({ label: parseDay(k).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }), v: wk[k].c / wk[k].n }));
  }, [attempts]);
  return <LineChart points={pts} fmt={(v) => `${Math.round(v * 100)}%`} empty="Practise across two different weeks to see your accuracy trend." />;
}

function MockTrend() {
  const mocks = useStore((s) => s.mocks);
  const pts = mocks.map((m, i) => ({ label: `#${i + 1}`, v: m.score / m.max }));
  return <LineChart points={pts} fmt={(v) => `${Math.round(v * 100)}%`} empty="Sit two mock papers to see a trend line." />;
}

function SpeedRevision() {
  const attempts = useStore((s) => s.attempts);
  const med = (xs: number[]) => {
    if (!xs.length) return 0;
    const a = [...xs].sort((p, q) => p - q);
    return a[Math.floor(a.length / 2)];
  };
  const bySector = (Object.keys(SECTORS) as (keyof typeof SECTORS)[]).map((k) => {
    const ids = new Set(TOPICS.filter((t) => t.sector === k).map((t) => t.id));
    const list = attempts.filter((a) => ids.has(a.topic) && a.correct);
    return { k, sec: med(list.map((a) => a.ms)) / 1000, n: list.length };
  });
  const rev = attempts.filter((a) => a.mode === "revision");
  const revAcc = rev.length ? rev.filter((a) => a.correct).length / rev.length : null;
  return (
    <div className="mt-4 grid grid-cols-2 gap-5 sm:grid-cols-4">
      {bySector.map((b) => (
        <div key={b.k}>
          <p className="t-label">{SECTORS[b.k].title}</p>
          <p className="t-num mt-1 text-[22px]">{b.n ? `${b.sec.toFixed(0)}s` : "–"}</p>
          <p className="t-label">median correct</p>
        </div>
      ))}
      <div>
        <p className="t-label">Revision</p>
        <p className="t-num mt-1 text-[22px]">{revAcc === null ? "–" : `${Math.round(revAcc * 100)}%`}</p>
        <p className="t-label">{rev.length} recalls</p>
      </div>
    </div>
  );
}
