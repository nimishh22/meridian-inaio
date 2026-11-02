"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { SECTORS, TOPICS, TOPIC_BY_ID } from "@/content/syllabus";
import { TIERS } from "@/lib/engine/core";
import type { TopicSnap } from "@/lib/engine/analysis";
import { cx } from "./ui";

const C = 500;
const R = 430;

function polar(aDeg: number, r: number) {
  const a = (aDeg * Math.PI) / 180;
  return { x: C + Math.cos(a) * r * R, y: C + Math.sin(a) * r * R };
}

function arcPath(a0: number, a1: number, r: number) {
  const p0 = polar(a0, r);
  const p1 = polar(a1, r);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  return `M ${p0.x} ${p0.y} A ${r * R} ${r * R} 0 ${large} 1 ${p1.x} ${p1.y}`;
}

/**
 * The Field: a polar survey chart of all 32 Stage 1 stations. Angle groups stations by syllabus
 * section; each station shows lesson completion (core), mastery (arc around the node) and tier
 * (tick marks). Prerequisite links are drawn as faint chords. The recommended next station
 * carries an amber reticle. Every station is a keyboard-focusable link.
 */
export function FieldMap({ snaps, next, retention, compact }: { snaps: TopicSnap[]; next?: string | null; retention?: Record<string, number>; compact?: boolean }) {
  const [hover, setHover] = useState<string | null>(null);
  const byId = useMemo(() => Object.fromEntries(snaps.map((s) => [s.topic.id, s])), [snaps]);
  const overall = snaps.reduce((a, s) => a + s.mastery, 0) / Math.max(1, snaps.length);
  const lessons = snaps.filter((s) => s.lessonDone).length;
  const h = hover ? TOPIC_BY_ID[hover] : null;
  const hs = hover ? byId[hover] : null;
  const hp = h ? polar(h.pos.a, h.pos.r) : null;

  return (
    <div className="relative">
      <svg viewBox="0 0 1000 1000" className="block h-auto w-full select-none" role="group" aria-label="Knowledge field: 32 syllabus stations">
        {/* rings */}
        {[0.25, 0.5, 0.75, 1].map((r) => (
          <circle key={r} cx={C} cy={C} r={r * R} fill="none" stroke="var(--line)" strokeDasharray={r === 1 ? undefined : "2 6"} />
        ))}
        {/* degree ticks on outer ring */}
        {Array.from({ length: 72 }, (_, i) => {
          const p0 = polar(i * 5, 1);
          const p1 = polar(i * 5, i % 6 === 0 ? 1.035 : 1.018);
          return <line key={i} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke="var(--line-2)" />;
        })}
        {/* sector arcs and labels */}
        {Object.values(SECTORS).map((s) => {
          const mid = (s.arc[0] + s.arc[1]) / 2;
          const lp = polar(mid, 1.1);
          return (
            <g key={s.id}>
              <path d={arcPath(s.arc[0] - 3, s.arc[1] + 3, 1.06)} fill="none" stroke="var(--ink-3)" strokeWidth="1" />
              {!compact && (
                <text x={lp.x} y={lp.y} textAnchor="middle" dominantBaseline="middle" fontFamily="var(--font-mono)" fontSize="15" letterSpacing="2.5" fill="var(--ink-3)">
                  {s.index} · {s.title.toUpperCase()}
                </text>
              )}
            </g>
          );
        })}
        {/* sweeping meridian */}
        <g className="meridian-sweep" style={{ transformOrigin: "500px 500px" }}>
          <line x1={C} y1={C} x2={C} y2={C - R} stroke="var(--amber)" strokeOpacity="0.35" />
        </g>
        {/* prerequisite chords */}
        {TOPICS.flatMap((t) =>
          t.prereqs.map((p) => {
            const a = polar(t.pos.a, t.pos.r);
            const b = polar(TOPIC_BY_ID[p].pos.a, TOPIC_BY_ID[p].pos.r);
            const lit = hover === t.id || hover === p;
            return <line key={t.id + p} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={lit ? "var(--ink-2)" : "var(--line-2)"} strokeOpacity={lit ? 0.9 : 0.45} strokeDasharray={lit ? undefined : "3 5"} />;
          }),
        )}
        {/* stations */}
        {TOPICS.map((t, i) => {
          const s = byId[t.id];
          const p = polar(t.pos.a, t.pos.r);
          const isNext = next === t.id;
          const ret = retention?.[t.id];
          const circ = 2 * Math.PI * 15;
          return (
            <Link key={t.id} href={`/field/${t.id}`} aria-label={`${t.code} ${t.title}. ${TIERS[s?.tier ?? 0]}, mastery ${Math.round((s?.mastery ?? 0) * 100)} percent`} onMouseEnter={() => setHover(t.id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(t.id)} onBlur={() => setHover(null)} data-cursor={`Open ${t.code}`} className="field-node outline-none">
              <motion.g initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 + i * 0.018, duration: 0.5, ease: [0.22, 0.8, 0.24, 1] }} style={{ transformOrigin: `${p.x}px ${p.y}px` }}>
                <circle cx={p.x} cy={p.y} r="26" fill="transparent" />
                {ret !== undefined && <circle cx={p.x} cy={p.y} r="22" fill="var(--teal)" opacity={0.08 + ret * 0.25} />}
                <circle cx={p.x} cy={p.y} r="15" fill="var(--bg)" stroke="var(--line-2)" />
                <circle cx={p.x} cy={p.y} r="15" fill="none" stroke="var(--teal)" strokeWidth="2.5" strokeDasharray={`${(s?.mastery ?? 0) * circ} ${circ}`} transform={`rotate(-90 ${p.x} ${p.y})`} style={{ transition: "stroke-dasharray 1s" }} />
                <circle cx={p.x} cy={p.y} r={s?.lessonDone ? 5 : 3} fill={s?.lessonDone ? "var(--ink)" : "var(--ink-4)"} />
                {Array.from({ length: Math.max(0, (s?.tier ?? 0) - 1) }, (_, k) => (
                  <line key={k} x1={p.x - 6 + k * 6} y1={p.y + 21} x2={p.x - 6 + k * 6} y2={p.y + 26} stroke="var(--teal)" strokeWidth="1.5" />
                ))}
                {isNext && (
                  <g className="next-reticle" style={{ transformOrigin: `${p.x}px ${p.y}px` }}>
                    {[0, 90, 180, 270].map((r) => (
                      <path key={r} d={`M ${p.x - 24} ${p.y - 16} v -8 h 8`} fill="none" stroke="var(--amber)" strokeWidth="1.5" transform={`rotate(${r} ${p.x} ${p.y})`} />
                    ))}
                  </g>
                )}
                {!compact && (
                  <text x={p.x} y={p.y - 24} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="11" letterSpacing="1" fill={hover === t.id ? "var(--ink)" : "var(--ink-4)"}>
                    {t.code}
                  </text>
                )}
              </motion.g>
            </Link>
          );
        })}
        {/* centre readout */}
        <g pointerEvents="none">
          <text x={C} y={C - 4} textAnchor="middle" fontFamily="var(--font-display)" fontSize={compact ? 120 : 110} fill="var(--ink)">
            {Math.round(overall * 100)}
            <tspan fontSize="40" fill="var(--ink-3)">%</tspan>
          </text>
          <text x={C} y={C + 40} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="14" letterSpacing="3" fill="var(--ink-3)">
            FIELD MASTERY
          </text>
          <text x={C} y={C + 64} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="13" letterSpacing="2" fill="var(--ink-4)">
            {lessons}/32 STATIONS SURVEYED
          </text>
        </g>
      </svg>
      {h && hs && hp && (
        <div className="pointer-events-none absolute z-10 w-60 -translate-x-1/2 border border-line-2 bg-bg-1 p-3" style={{ left: `${(hp.x / 1000) * 100}%`, top: `calc(${(hp.y / 1000) * 100}% + 26px)` }}>
          <p className="t-label">
            {h.code} · {SECTORS[h.sector].title}
          </p>
          <p className="mt-1 text-[15px] leading-snug text-ink">{h.title}</p>
          <div className="mt-2 flex items-center justify-between">
            <span className={cx("t-label", hs.tier >= 3 ? "!text-teal" : "")}>{TIERS[hs.tier]}</span>
            <span className="t-num text-[13px] text-ink-2">{Math.round(hs.mastery * 100)}%</span>
          </div>
        </div>
      )}
      <style>{`
        .meridian-sweep { animation: sweep 48s linear infinite; }
        @keyframes sweep { to { transform: rotate(360deg); } }
        .next-reticle { animation: breathe 2.4s ease-in-out infinite; }
        @keyframes breathe { 50% { transform: scale(1.12); } }
        .field-node:focus-visible circle:nth-of-type(3) { stroke: var(--amber); }
        html[data-motion="reduced"] .meridian-sweep, html[data-motion="reduced"] .next-reticle { animation: none; }
      `}</style>
    </div>
  );
}
