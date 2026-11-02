"use client";

import { useEffect, useState } from "react";
import { useTier } from "@/lib/entitlements";
import { DEBRIEF_COST } from "@/lib/plans";
import type { MockResult } from "@/lib/types";
import { Glyph } from "../glyphs";
import { Label, Panel, Skeleton, Tex } from "../ui";
import { UpgradeCard } from "./upgrade";

const key = (id: string) => `meridian.debrief.${id}`;

/** Elite: one AI-written analysis per mock, cached on the device so it is never charged twice. */
export function DebriefPanel({ mock, byTopic, byDiff, unanswered }: { mock: MockResult; byTopic: Record<string, { c: number; n: number }>; byDiff: Record<number, { c: number; n: number }>; unanswered: number }) {
  const tier = useTier();
  const [text, setText] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    try {
      const t = localStorage.getItem(key(mock.id));
      if (t) setText(t);
    } catch {
      /* storage unavailable */
    }
  }, [mock.id]);

  if (tier !== "elite")
    return (
      <UpgradeCard need="elite" title="Get an AI debrief of this paper" className="mt-8">
        Architect members get a written analysis of their three weakest stations, likely misconceptions, time management and a 3-day repair plan after every mock.
      </UpgradeCard>
    );

  const run = async () => {
    setBusy(true);
    setErr(null);
    try {
      const r = await fetch("/api/debrief", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind: mock.kind,
          score: mock.score,
          max: mock.max,
          usedSec: mock.usedSec,
          durationMin: mock.durationMin,
          unanswered,
          byTopic: Object.entries(byTopic).map(([topic, v]) => ({ topic, ...v })),
          byDiff: Object.entries(byDiff).map(([d, v]) => ({ d: Number(d), ...v })),
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message ?? "The debrief could not be generated.");
      setText(d.text);
      try {
        localStorage.setItem(key(mock.id), d.text);
      } catch {
        /* cache is best effort */
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "The debrief could not be generated.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel className="mt-8 p-5 md:p-6" ticks>
      <div className="flex flex-wrap items-center gap-3">
        <Glyph name="companion" size={18} className="text-amber" />
        <Label>AI debrief · Architect</Label>
      </div>
      {text ? (
        <div className="mt-4 max-w-3xl whitespace-pre-line text-[15px] leading-relaxed text-ink-2">
          <Tex>{text}</Tex>
        </div>
      ) : busy ? (
        <div className="mt-4 space-y-2" aria-busy="true">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button className="btn btn-primary min-h-[44px]" onClick={run} data-testid="run-debrief">
            Write my debrief
          </button>
          <span className="t-label">Uses {DEBRIEF_COST} of today&apos;s AI messages</span>
        </div>
      )}
      {err && (
        <p role="alert" className="mt-3 text-[14px] text-rust">
          {err}
        </p>
      )}
    </Panel>
  );
}
