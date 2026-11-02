"use client";

import { useCan } from "@/lib/entitlements";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { TOPICS, TOPIC_BY_ID } from "@/content/syllabus";
import { useStore } from "@/lib/store";
import { EventFormSchema } from "@/lib/schema";
import { addDays, dayKey, parseDay } from "@/lib/engine/util";
import type { EventType } from "@/lib/types";
import { Hydrated } from "../gate";
import { Glyph } from "../glyphs";
import { cx, Label, PageHead, Panel } from "../ui";

const TYPE_TONE: Record<EventType, string> = {
  lesson: "bg-ink",
  practice: "bg-teal",
  revision: "bg-teal-2",
  mock: "bg-amber",
  mission: "bg-amber",
  custom: "bg-ink-3",
};

export function CalendarView() {
  return (
    <Hydrated>
      <Inner />
    </Hydrated>
  );
}

function Inner() {
  const s = useStore();
  const autoPlan = useStore((x) => x.autoPlan);
  const toggle = useStore((x) => x.toggleEvent);
  const del = useStore((x) => x.deleteEvent);
  const canPlan = useCan("autoplan");
  const today = dayKey();
  const [cursor, setCursor] = useState(() => today.slice(0, 7));
  const [sel, setSel] = useState(today);
  const [msg, setMsg] = useState<string | null>(null);

  const first = parseDay(cursor + "-01");
  const startOffset = (first.getDay() + 6) % 7;
  const gridStart = addDays(cursor + "-01", -startOffset);
  const cells = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  const byDate = useMemo(() => {
    const m: Record<string, typeof s.events> = {};
    s.events.forEach((e) => (m[e.date] ??= []).push(e));
    return m;
  }, [s.events]);
  const missionsToday = s.missions?.date === today ? s.missions.list : [];
  const dayEvents = byDate[sel] ?? [];
  const monthLabel = first.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const moveMonth = (n: number) => {
    const d = new Date(first);
    d.setMonth(d.getMonth() + n);
    setCursor(dayKey(d).slice(0, 7));
  };
  const weekStart = addDays(today, -((parseDay(today).getDay() + 6) % 7));
  const weekMins = Array.from({ length: 7 }, (_, i) => (byDate[addDays(weekStart, i)] ?? []).reduce((a, e) => a + e.minutes, 0));

  return (
    <div>
      <PageHead
        index="08"
        kicker="Calendar · Study plan"
        title={<>Calendar.</>}
        aside={
          canPlan ? (
            <button
              className="btn btn-primary min-h-[44px]"
              onClick={() => {
                const n = autoPlan();
                setMsg(`Generated ${n} sessions from today to ${s.profile.examDate}. Manual and completed entries were kept.`);
              }}
              data-testid="auto-plan"
            >
              Generate study plan
            </button>
          ) : (
            <Link href="/pricing?plan=pro" className="btn min-h-[44px]" data-testid="auto-plan-locked">
              Auto plan <span className="!text-amber">Pro</span>
            </Link>
          )
        }
      >
        The planner paces remaining lessons in prerequisite order within your {s.profile.dailyMinutes}-minute daily budget, adds revision every third day and weekly mocks in the final month.
      </PageHead>
      {msg && <p className="t-label mb-6 !text-teal">{msg}</p>}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Panel className="p-4 md:p-6">
          <div className="mb-4 flex items-center justify-between">
            <button className="btn btn-sm btn-ghost" onClick={() => moveMonth(-1)} aria-label="Previous month">
              <Glyph name="prev" size={14} />
            </button>
            <p className="t-display text-[28px]">{monthLabel}</p>
            <button className="btn btn-sm btn-ghost" onClick={() => moveMonth(1)} aria-label="Next month">
              <Glyph name="next" size={14} />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-px border border-line bg-line">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div key={d} className="t-label bg-bg-1 px-2 py-2">
                {d}
              </div>
            ))}
            {cells.map((d) => {
              const evs = byDate[d] ?? [];
              const inMonth = d.slice(0, 7) === cursor;
              const isExam = d === s.profile.examDate;
              return (
                <button key={d} onClick={() => setSel(d)} aria-pressed={sel === d} aria-label={`${d}, ${evs.length} sessions`} className={cx("relative flex min-h-[64px] flex-col items-start gap-1 bg-bg-1 p-1.5 text-left transition-colors hover:bg-bg-2 md:min-h-[88px] md:p-2", !inMonth && "opacity-40", sel === d && "!bg-bg-2 outline outline-1 outline-ink-2")}>
                  <span className={cx("t-num text-[11px]", d === today ? "bg-amber px-1 text-amber-ink" : "text-ink-3")}>{parseDay(d).getDate()}</span>
                  {isExam && <span className="t-label !text-[8.5px] !text-amber">Stage 1</span>}
                  <span className="flex flex-wrap gap-[3px]">
                    {evs.slice(0, 6).map((e) => (
                      <span key={e.id} className={cx("h-1.5 w-1.5", TYPE_TONE[e.type], e.done && "opacity-30")} />
                    ))}
                  </span>
                  {evs.length > 0 && <span className="t-label mt-auto hidden !text-[9px] md:block">{evs.reduce((a, e) => a + e.minutes, 0)}m</span>}
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-4">
            {(Object.keys(TYPE_TONE) as EventType[]).map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <span className={cx("h-2 w-2", TYPE_TONE[t])} />
                <span className="t-label">{t}</span>
              </span>
            ))}
          </div>
          <div className="mt-6 border-t border-line pt-5">
            <Label>This week · minutes planned vs {s.profile.dailyMinutes}/day</Label>
            <div className="mt-3 grid grid-cols-7 gap-2">
              {weekMins.map((m, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div className="relative flex h-20 w-full items-end bg-bg-2">
                    <div className="w-full bg-ink-3" style={{ height: `${Math.min(100, (m / (s.profile.dailyMinutes * 1.5)) * 100)}%` }} />
                    <span className="absolute inset-x-0 h-px bg-amber" style={{ bottom: `${(1 / 1.5) * 100}%` }} />
                  </div>
                  <span className="t-num text-[10px]">{m}</span>
                </div>
              ))}
            </div>
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel className="p-5 md:p-6">
            <Label>{parseDay(sel).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</Label>
            {sel === today && missionsToday.length > 0 && (
              <div className="mt-3 border-b border-line pb-3">
                <p className="t-label mb-1 !text-amber">Directives due tonight</p>
                {missionsToday.map((m) => (
                  <p key={m.id} className={cx("text-[14px]", m.claimedAt ? "text-ink-3 line-through" : "text-ink-2")}>
                    {m.title}
                  </p>
                ))}
              </div>
            )}
            <ul className="mt-3 divide-y divide-line">
              {dayEvents.map((e) => (
                <li key={e.id} className="flex items-center gap-3 py-3">
                  <button onClick={() => toggle(e.id)} aria-pressed={e.done} aria-label={e.done ? "Mark not done" : "Mark done"} className={cx("flex h-5 w-5 shrink-0 items-center justify-center border", e.done ? "border-teal bg-teal text-bg" : "border-line-2")}>
                    {e.done && <Glyph name="check" size={12} />}
                  </button>
                  <span className={cx("h-2 w-2 shrink-0", TYPE_TONE[e.type])} />
                  <span className="min-w-0 flex-1">
                    <span className={cx("block truncate text-[14.5px]", e.done && "text-ink-3 line-through")}>{e.title}</span>
                    <span className="t-label">
                      {e.type} · {e.minutes} min · {e.source}
                    </span>
                  </span>
                  {e.topicId && (
                    <Link href={e.type === "lesson" ? `/field/${e.topicId}` : `/drill?topic=${e.topicId}`} className="t-label hover:text-ink">
                      Open
                    </Link>
                  )}
                  {e.type === "mock" && (
                    <Link href="/chamber" className="t-label hover:text-ink">
                      Open
                    </Link>
                  )}
                  <button onClick={() => del(e.id)} className="text-ink-4 hover:text-rust" aria-label="Delete session">
                    <Glyph name="trash" size={14} />
                  </button>
                </li>
              ))}
              {!dayEvents.length && <li className="py-4 text-[14px] text-ink-3">Nothing scheduled.</li>}
            </ul>
          </Panel>
          <AddEvent date={sel} />
        </div>
      </div>
    </div>
  );
}

function AddEvent({ date }: { date: string }) {
  const save = useStore((x) => x.saveEvent);
  type F = z.input<typeof EventFormSchema>;
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<F, unknown, z.output<typeof EventFormSchema>>({ resolver: zodResolver(EventFormSchema), values: { title: "", date, type: "practice", minutes: 30, topicId: "" } });
  return (
    <Panel className="p-5 md:p-6">
      <Label>Schedule a session</Label>
      <form
        className="mt-4 space-y-3"
        onSubmit={handleSubmit((v) => {
          save({ title: v.title, date: v.date, type: v.type, minutes: v.minutes, topicId: v.topicId || undefined, done: false });
          reset({ title: "", date, type: "practice", minutes: 30, topicId: "" });
        })}
      >
        <input className="field-input" placeholder="What will you do?" {...register("title")} aria-label="Title" />
        {errors.title && <p className="text-[13px] text-rust">{errors.title.message}</p>}
        <div className="grid grid-cols-3 gap-2">
          <input type="date" className="field-input" {...register("date")} aria-label="Date" />
          <select className="field-input" {...register("type")} aria-label="Type">
            {["lesson", "practice", "revision", "mock", "custom"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <input type="number" className="field-input" {...register("minutes")} aria-label="Minutes" />
        </div>
        {errors.minutes && <p className="text-[13px] text-rust">{errors.minutes.message}</p>}
        <select className="field-input" {...register("topicId")} aria-label="Station (optional)">
          <option value="">No station</option>
          {TOPICS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.code} {TOPIC_BY_ID[t.id].title}
            </option>
          ))}
        </select>
        <button className="btn btn-sm btn-primary">Add to calendar</button>
      </form>
    </Panel>
  );
}
