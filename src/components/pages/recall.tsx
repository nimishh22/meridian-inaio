"use client";

import { getQuestion, standaloneFor, useBankVersion } from "@/lib/bank";
import { useTier } from "@/lib/entitlements";
import type { Question } from "@/content/types";
import { useMemo, useState } from "react";
import { TOPIC_BY_ID } from "@/content/syllabus";
import { useStore } from "@/lib/store";
import { dueCards, retention } from "@/lib/engine/core";
import { topicSnapshot } from "@/lib/engine/analysis";
import { DAY } from "@/lib/engine/util";
import { Hydrated } from "../gate";
import { Session } from "../session";
import { cx, Empty, Label, PageHead, Panel } from "../ui";

export function RecallView() {
  return (
    <Hydrated>
      <Inner />
    </Hydrated>
  );
}

function Inner() {
  const s = useStore();
  const [session, setSession] = useState<{ list: Question[]; title: string } | null>(null);
  const tier = useTier();
  useBankVersion();
  const [now] = useState(() => Date.now());
  const due = dueCards(s.srs);
  const cards = Object.entries(s.srs);
  const upcoming = cards.filter(([, c]) => new Date(c.due).getTime() > now).sort(([, a], [, b]) => a.due.localeCompare(b.due));
  // Reinforcement: stations with good mastery that have gone quiet for 10+ days.
  const reinforce = useMemo(
    () => topicSnapshot(s).filter((x) => x.mastery >= 0.6 && x.lastAt && now - x.lastAt > 10 * DAY),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [s],
  );
  const buckets = [0, 0, 0, 0, 0];
  cards.forEach(([, c]) => {
    const r = retention(c, now);
    buckets[Math.min(4, Math.floor(r * 5))]++;
  });

  if (session) return <Session questions={session.list} mode="revision" title={session.title} onExit={() => setSession(null)} />;

  // Items whose content is not on this device (e.g. premium items after a downgrade) are skipped.
  const dueQs = due.map((d) => getQuestion(d.qid)).filter((q): q is Question => !!q);
  const reinforceQs = reinforce.flatMap((x) => standaloneFor(tier, x.topic.id).slice(0, 2));
  // Forecast: cards due per day for the next 7 days
  const forecast = Array.from({ length: 7 }, (_, d) => upcoming.filter(([, c]) => Math.floor((new Date(c.due).getTime() - now) / DAY) === d).length);
  const fmax = Math.max(1, ...forecast);

  return (
    <div>
      <PageHead index="04" kicker="Recall · Spaced repetition" title={<>Recall.</>}>
        Items return just before you are likely to forget them. Wrong answers come back in ten minutes, correct ones after 1, 3, then a growing number of days.
      </PageHead>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="space-y-8">
          <Panel className="p-6 md:p-8" ticks>
            <Label>Due now</Label>
            <p className="t-display mt-2 text-[96px] leading-none" data-testid="due-count">
              {due.length}
            </p>
            <p className="mt-2 text-[15px] text-ink-3">Prioritised by lapses (questions you keep missing), then by how overdue they are.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <button className="btn btn-primary" disabled={!dueQs.length} onClick={() => setSession({ list: dueQs.slice(0, 20), title: "Recall queue" })} data-testid="start-recall">
                Review {Math.min(20, dueQs.length)} items
              </button>
              {reinforceQs.length > 0 && (
                <button className="btn" onClick={() => setSession({ list: reinforceQs.slice(0, 10), title: "Reinforcement" })}>
                  Reinforce mastered stations
                </button>
              )}
            </div>
          </Panel>
          {!cards.length && (
            <Empty title="Nothing to recall yet.">
              Every question you answer creates a revision card. Complete a lesson check or a short drill and your queue will start filling.
            </Empty>
          )}
          {due.length > 0 && (
            <Panel className="p-5">
              <Label>Queue</Label>
              <ul className="mt-3 divide-y divide-line">
                {due.filter((d) => getQuestion(d.qid)).slice(0, 12).map(({ qid, card }) => (
                  <li key={qid} className="grid grid-cols-[56px_1fr_auto] items-center gap-3 py-2.5 text-[13.5px]">
                    <span className="t-num text-[11px] text-ink-4">{TOPIC_BY_ID[getQuestion(qid)!.topic].code}</span>
                    <span className="truncate text-ink-2">{getQuestion(qid)!.prompt.replace(/\$/g, "").slice(0, 80)}</span>
                    <span className={cx("t-label", card.lapses > 1 && "!text-rust")}>{card.lapses} lapses</span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>

        <div className="space-y-8">
          <Panel className="p-5 md:p-6">
            <Label>Estimated retention across {cards.length} cards</Label>
            <div className="mt-5 flex h-36 items-end gap-2">
              {buckets.map((b, i) => (
                <div key={i} className="flex flex-1 flex-col items-center gap-2">
                  <span className="t-num text-[11px] text-ink-3">{b}</span>
                  <div className="w-full bg-teal" style={{ height: `${(b / Math.max(1, ...buckets)) * 100}%`, opacity: 0.3 + i * 0.17, minHeight: b ? 2 : 0 }} />
                  <span className="t-label !text-[9px]">{i * 20}-{i * 20 + 20}%</span>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[13px] text-ink-3">Recall probability from a simple forgetting curve: stability grows with each successful interval and with ease.</p>
          </Panel>
          <Panel className="p-5 md:p-6">
            <Label>Next 7 days</Label>
            <div className="mt-5 grid grid-cols-7 gap-2">
              {forecast.map((n, d) => (
                <div key={d} className="flex flex-col items-center gap-2">
                  <div className="flex h-24 w-full items-end bg-bg-2">
                    <div className="w-full bg-ink-3" style={{ height: `${(n / fmax) * 100}%` }} />
                  </div>
                  <span className="t-num text-[11px]">{n}</span>
                  <span className="t-label !text-[9px]">{d === 0 ? "Today" : `+${d}d`}</span>
                </div>
              ))}
            </div>
          </Panel>
          {reinforce.length > 0 && (
            <Panel className="p-5">
              <Label>Quiet but strong</Label>
              <p className="mt-2 text-[14px] text-ink-2">{reinforce.map((x) => x.topic.title).join(", ")}</p>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
