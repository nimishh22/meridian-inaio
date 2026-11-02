"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SECTORS } from "@/content/syllabus";
import { LESSON_BY_TOPIC } from "@/content/lessons";
import type { SectorId } from "@/content/types";
import { useStore } from "@/lib/store";
import { nextLesson, topicSnapshot } from "@/lib/engine/analysis";
import { TIERS } from "@/lib/engine/core";
import { FieldMap } from "../field-map";
import { Hydrated } from "../gate";
import { cx, Meter, PageHead, Panel } from "../ui";

export function FieldView() {
  return (
    <Hydrated>
      <Inner />
    </Hydrated>
  );
}

function Inner() {
  const s = useStore();
  const snaps = useMemo(() => topicSnapshot(s), [s]);
  const nl = nextLesson(s);
  const [filter, setFilter] = useState<SectorId | "all">("all");
  const done = snaps.filter((x) => x.lessonDone).length;

  return (
    <div>
      <PageHead index="02" kicker="Field · Learning path" title={<>The Field.</>} aside={<p className="t-num text-[13px] text-ink-3">{done}/32 surveyed</p>}>
        Every station is open from the start. Prerequisite links are recommendations, not locks. Follow the amber reticle for the suggested order.
      </PageHead>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="lg:sticky lg:top-20 lg:self-start">
          <Panel className="p-2 md:p-4" ticks>
            <FieldMap snaps={snaps} next={nl?.id} />
          </Panel>
        </div>

        <div>
          <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter by section">
            {(["all", "foundations", "theory", "algorithms"] as const).map((f) => (
              <button key={f} role="tab" aria-selected={filter === f} data-active={filter === f} className="chip" onClick={() => setFilter(f)}>
                {f === "all" ? "All sections" : `${SECTORS[f].index} ${SECTORS[f].title}`}
              </button>
            ))}
          </div>
          {(Object.keys(SECTORS) as SectorId[])
            .filter((k) => filter === "all" || filter === k)
            .map((k) => {
              const sec = SECTORS[k];
              const list = snaps.filter((x) => x.topic.sector === k);
              return (
                <section key={k} className="mb-12">
                  <div className="mb-3 flex items-baseline gap-4 border-b border-line-2 pb-3">
                    <span className="t-num text-[28px] text-ink-4">{sec.index}</span>
                    <div>
                      <h2 className="t-display text-[32px]">{sec.title}</h2>
                      <p className="t-label">{sec.official}</p>
                    </div>
                  </div>
                  <p className="mb-4 text-[14px] text-ink-3">{sec.note}</p>
                  <ol>
                    {list.map((x) => (
                      <li key={x.topic.id}>
                        <Link href={`/field/${x.topic.id}`} className={cx("group grid grid-cols-[52px_1fr_auto] items-center gap-4 border-b border-line py-4 transition-colors hover:bg-bg-1 md:grid-cols-[60px_1fr_150px_90px]", nl?.id === x.topic.id && "bg-bg-1")} data-cursor={`Open ${x.topic.code}`}>
                          <span className={cx("t-num pl-2 text-[12px]", x.lessonDone ? "text-ink" : "text-ink-4")}>{x.topic.code}</span>
                          <span>
                            <span className="flex items-center gap-2 text-[16px] text-ink">
                              {x.topic.title}
                              {nl?.id === x.topic.id && <span className="t-label !text-amber">Next</span>}
                            </span>
                            <span className="mt-0.5 block text-[13.5px] text-ink-3">{x.topic.blurb}</span>
                          </span>
                          <span className="hidden md:block">
                            <Meter value={x.mastery} cells={10} label={`${x.topic.title} mastery`} />
                            <span className="t-label mt-1.5 block">
                              {TIERS[x.tier]} · {Math.round(x.mastery * 100)}%
                            </span>
                          </span>
                          <span className="t-label pr-2 text-right">
                            {x.lessonDone ? (x.quizPassed ? "Verified" : "Read") : `${LESSON_BY_TOPIC[x.topic.id].minutes} min`}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                </section>
              );
            })}
        </div>
      </div>
    </div>
  );
}
