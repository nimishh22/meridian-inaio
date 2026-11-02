"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useUi, type Celebration } from "@/lib/store";
import { ACHIEVEMENTS } from "@/lib/engine/analysis";
import { TIERS } from "@/lib/engine/core";
import { TOPIC_BY_ID } from "@/content/syllabus";
import { Insignia } from "../glyphs";

type Toast = Extract<Celebration, { type: "xp" }>;
type Big = Exclude<Celebration, Toast>;

/** Routes queued celebrations: XP becomes a quiet ticker; milestones get a full-width moment. */
export function Celebrations() {
  const queue = useUi((s) => s.queue);
  const shift = useUi((s) => s.shift);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [bigs, setBigs] = useState<Big[]>([]);

  useEffect(() => {
    if (!queue.length) return;
    const c = queue[0];
    shift();
    if (c.type === "xp") {
      setToasts((t) => [...t.slice(-3), c]);
      setTimeout(() => setToasts((t) => t.filter((x) => x.id !== c.id)), 2600);
    } else setBigs((b) => [...b, c]);
  }, [queue, shift]);

  const big = bigs[0];
  useEffect(() => {
    if (!big) return;
    const t = setTimeout(() => setBigs((b) => b.slice(1)), 3600);
    return () => clearTimeout(t);
  }, [big]);

  return (
    <>
      <div aria-live="polite" className="pointer-events-none fixed bottom-20 right-4 z-[60] flex flex-col items-end gap-1.5 lg:bottom-6 lg:right-8">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 14, clipPath: "inset(0 0 100% 0)" }}
              animate={{ opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.4, ease: [0.22, 0.8, 0.24, 1] }}
              className="flex items-center gap-3 border border-line bg-bg-1 px-3 py-2"
            >
              <span className="t-num text-[15px] text-amber">+{t.amount} XP</span>
              <span className="t-label max-w-[220px] truncate">{t.label}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {big && (
          <motion.div
            key={big.id}
            role="status"
            aria-live="assertive"
            className="fixed inset-x-0 top-20 z-[70] flex justify-center px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setBigs((b) => b.slice(1))}
          >
            <motion.div
              initial={{ clipPath: "inset(0 50% 0 50%)" }}
              animate={{ clipPath: "inset(0 0% 0 0%)" }}
              exit={{ clipPath: "inset(0 50% 0 50%)" }}
              transition={{ duration: 0.55, ease: [0.22, 0.8, 0.24, 1] }}
              className="panel flex w-full max-w-xl items-center gap-6 border-line-2 bg-bg-1 p-6"
            >
              <BigContent c={big} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function BigContent({ c }: { c: Big }) {
  if (c.type === "level")
    return (
      <>
        <LevelDial level={c.level} />
        <div>
          <p className="t-label text-amber">Clearance raised</p>
          <p className="t-display mt-1 text-[40px]">Level {c.level}</p>
          <p className="text-[14px] text-ink-3">Rank: {c.rank}. New options may be waiting in Operator.</p>
        </div>
      </>
    );
  if (c.type === "achievement") {
    const a = ACHIEVEMENTS.find((x) => x.id === c.achId)!;
    return (
      <>
        <motion.div initial={{ rotate: -90, scale: 0.6 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 160, damping: 14 }}>
          <Insignia glyph={a.glyph} earned size={72} />
        </motion.div>
        <div>
          <p className="t-label text-amber">Insignia earned</p>
          <p className="t-display mt-1 text-[36px]">{a.title}</p>
          <p className="text-[14px] text-ink-3">{a.detail}</p>
        </div>
      </>
    );
  }
  if (c.type === "tier") {
    const t = TOPIC_BY_ID[c.topicId];
    return (
      <>
        <TierRings tier={c.tier} />
        <div>
          <p className="t-label text-teal">Station {t.code}</p>
          <p className="t-display mt-1 text-[36px]">{TIERS[c.tier]}</p>
          <p className="text-[14px] text-ink-3">{t.title} has reached a new mastery tier.</p>
        </div>
      </>
    );
  }
  return (
    <>
      <p className="t-num text-[64px] leading-none text-amber">{c.days}</p>
      <div>
        <p className="t-label text-amber">Consistency</p>
        <p className="t-display mt-1 text-[36px]">{c.days}-day streak</p>
        <p className="text-[14px] text-ink-3">Steady beats intense. Keep the cadence.</p>
      </div>
    </>
  );
}

function LevelDial({ level }: { level: number }) {
  return (
    <svg width="84" height="84" viewBox="0 0 84 84" aria-hidden>
      <circle cx="42" cy="42" r="38" fill="none" stroke="var(--line-2)" />
      <motion.circle cx="42" cy="42" r="38" fill="none" stroke="var(--amber)" strokeWidth="2" pathLength={1} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: [0.22, 0.8, 0.24, 1] }} transform="rotate(-90 42 42)" />
      {Array.from({ length: 24 }, (_, i) => (
        <line key={i} x1="42" y1="6" x2="42" y2={i % 6 === 0 ? 12 : 9} stroke="var(--ink-3)" transform={`rotate(${i * 15} 42 42)`} />
      ))}
      <text x="42" y="50" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="22" fill="var(--ink)">
        {level}
      </text>
    </svg>
  );
}

function TierRings({ tier }: { tier: number }) {
  return (
    <svg width="84" height="84" viewBox="0 0 84 84" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <motion.circle
          key={i}
          cx="42"
          cy="42"
          r={12 + i * 9}
          fill="none"
          stroke={i < tier ? "var(--teal)" : "var(--line-2)"}
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: i * 0.12, duration: 0.5 }}
          style={{ transformOrigin: "42px 42px" }}
        />
      ))}
    </svg>
  );
}
