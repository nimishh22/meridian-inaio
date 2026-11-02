"use client";

import { getQuestion } from "@/lib/bank";
import Link from "next/link";
import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { EXAM_FACTS, SECTORS, topicsIn } from "@/content/syllabus";
import { useStore } from "@/lib/store";
import { topicSnapshot } from "@/lib/engine/analysis";
import { daysBetween, dayKey } from "@/lib/engine/util";
import { cloudEnabled } from "@/lib/supabase";
import { ProfileSchema } from "@/lib/schema";
import { PLANS } from "@/lib/plans";
import { FieldMap } from "../field-map";
import { PracticeCard } from "../question";
import { MeridianMark } from "../shell/nav";
import { Footer } from "../shell/shell";
import { Glyph } from "../glyphs";
import type { SectorId } from "@/content/types";

export function Landing() {
  const state = useStore();
  const days = daysBetween(dayKey(), EXAM_FACTS.stage1Date);
  return (
    <div className="relative">
      <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center gap-4 px-5 md:px-10">
        <MeridianMark />
        <span className="font-mono text-[11px] tracking-[0.28em]">MERIDIAN</span>
        <nav className="ml-auto flex items-center gap-2">
          {cloudEnabled() && (
            <Link href="/auth" className="btn btn-ghost btn-sm">
              Sign in
            </Link>
          )}
          <a href="#begin" className="btn btn-sm btn-primary min-h-[40px]">
            Start free
          </a>
        </nav>
      </header>

      {/* ------------------------------------------------ hero ------------------------------------------------ */}
      <section className="relative grid min-h-[100svh] items-center overflow-hidden px-5 pt-20 md:grid-cols-[1.1fr_1fr] md:px-10">
        <div className="relative z-10 max-w-3xl">
          <motion.p className="t-label mb-8 flex flex-wrap items-center gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            <span className="text-amber">INAIO 2027 · Stage 1</span>
            <span className="h-px w-8 bg-line-2" />
            {days > 0 ? `${days} days to 13 Dec 2026` : "Exam day has passed"}
          </motion.p>
          <h1 className="t-display text-[54px] sm:text-[84px] lg:text-[116px]">
            {["Thirty-two", "stations.", "One"].map((w, i) => (
              <motion.span key={w} className="mr-[0.22em] inline-block" initial={{ y: "0.6em", opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 + i * 0.08, duration: 0.8, ease: [0.22, 0.8, 0.24, 1] }}>
                {w}
              </motion.span>
            ))}
            <motion.em className="inline-block" initial={{ y: "0.6em", opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6, duration: 0.8, ease: [0.22, 0.8, 0.24, 1] }}>
              morning in December.
            </motion.em>
          </h1>
          <motion.p className="t-body mt-8 text-[18px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
            Meridian maps the official INAIO Stage 1 syllabus as a field of stations you survey one by one: a lesson, a knowledge check, drills that remember what you forget, and a timed exam room. Your progress is the map.
          </motion.p>
          <motion.div className="mt-10 flex flex-wrap gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.05 }}>
            <a href="#begin" className="btn btn-primary min-h-[44px]" data-testid="start-free">
              Start free
            </a>
            <a href="#try" className="btn">
              Try a real question first
            </a>
          </motion.div>
        </div>
        <motion.div className="pointer-events-auto relative mt-10 md:-mr-[18vw] md:mt-0" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.4, ease: [0.22, 0.8, 0.24, 1] }}>
          <FieldMap snaps={topicSnapshot(state)} next="patterns" />
        </motion.div>
        <div className="absolute inset-x-5 bottom-6 flex items-end justify-between md:inset-x-10">
          <p className="t-label">Scroll to survey</p>
          <p className="t-label hidden md:block">
            {EXAM_FACTS.stage1Window} · {EXAM_FACTS.mode}
          </p>
        </div>
      </section>

      <SectorTrack />
      <TryOne />
      <Loop />
      <Honesty />
      <PricingTeaser />
      <Begin />
      <Footer />
    </div>
  );
}

/* ---------------------------------------- pinned horizontal section ---------------------------------------- */

function SectorTrack() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-66.666%"]);
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const ids: SectorId[] = ["foundations", "theory", "algorithms"];
  return (
    <section ref={ref} className="relative h-[300vh] border-t border-line" aria-label="The three syllabus sections">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        <div className="flex items-end justify-between px-5 pb-6 pt-24 md:px-10">
          <h2 className="t-display max-w-2xl text-[40px] md:text-[64px]">
            The official syllabus, <em>three sections deep.</em>
          </h2>
          <div className="hidden w-48 md:block">
            <p className="t-label mb-2">Section</p>
            <div className="h-px bg-line">
              <motion.div className="h-px bg-amber" style={{ width: bar }} />
            </div>
          </div>
        </div>
        <motion.div className="flex h-full w-[300%]" style={{ x }}>
          {ids.map((id) => {
            const s = SECTORS[id];
            const list = topicsIn(id);
            return (
              <div key={id} className="grid w-1/3 grid-rows-[auto_1fr] border-t border-line px-5 py-8 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] md:grid-rows-1 md:px-10">
                <div className="pr-8">
                  <p className="t-num text-[120px] leading-none text-ink-4 md:text-[200px]">{s.index}</p>
                  <p className="t-display mt-2 text-[40px]">{s.title}</p>
                  <p className="t-label mt-2">{s.official}</p>
                  <p className="t-body mt-4">{s.note}</p>
                </div>
                <ol className="mt-6 grid content-start gap-x-8 sm:grid-cols-2 md:mt-0">
                  {list.map((t) => (
                    <li key={t.id} className="flex items-baseline gap-4 border-b border-line py-2.5">
                      <span className="t-num w-10 text-[12px] text-ink-4">{t.code}</span>
                      <span className="text-[15px] text-ink-2">{t.title}</span>
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------------------------------- live demo ---------------------------------------- */

function TryOne() {
  const [i, setI] = useState(0);
  const ids = ["pat-04", "bayes-02", "cm-05"];
  return (
    <section id="try" className="grid gap-10 border-t border-line px-5 py-24 md:grid-cols-[0.8fr_1.2fr] md:px-10">
      <div className="md:sticky md:top-24 md:self-start">
        <p className="t-label mb-4">Live, not a mock-up</p>
        <h2 className="t-display text-[40px] md:text-[56px]">
          Answer a question. <em>It counts.</em>
        </h2>
        <p className="t-body mt-5">This is the real practice engine. Your answer is graded, scheduled for spaced revision, and saved to this browser. If you begin a profile below, it carries over.</p>
        <div className="mt-6 flex gap-2">
          {ids.map((id, k) => (
            <button key={id} className="chip" data-active={k === i} onClick={() => setI(k)}>
              {getQuestion(id)!.topic.replace("-", " ")}
            </button>
          ))}
        </div>
        <p className="t-label mt-8">190+ original practice items · 32 stations · lessons free forever</p>
      </div>
      <PracticeCard key={ids[i]} q={getQuestion(ids[i])!} mode="topic" onNext={() => setI((i + 1) % ids.length)} nextLabel="Another" />
    </section>
  );
}

/* ---------------------------------------- loop with scroll-drawn rail ---------------------------------------- */

const LOOP = [
  { k: "Briefing", g: "bridge", d: "Each day opens with three missions generated from your syllabus progress, weak stations and the days left to the exam." },
  { k: "Lesson", g: "field", d: "Every station has objectives, explanations, worked examples, formulas, common mistakes and an interactive instrument where it helps." },
  { k: "Drill", g: "drill", d: "Topic, mixed, timed, bookmarked or wrong-answer practice. XP rewards first solves and due revisions, never repetition." },
  { k: "Recall", g: "recall", d: "Spaced repetition brings back exactly the items you are about to forget, and reinforces stations you mastered weeks ago." },
  { k: "Chamber", g: "chamber", d: "Timed mock exams with navigation, flags, autosave and auto-submit. Afterwards, Targeted Practice reads your mistakes and explains its picks." },
];

function Loop() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const h = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  return (
    <section className="border-t border-line px-5 py-24 md:px-10">
      <h2 className="t-display max-w-3xl text-[40px] md:text-[64px]">
        A daily loop built on <em>how memory actually works.</em>
      </h2>
      <div ref={ref} className="relative mt-16 grid gap-0 pl-10 md:pl-16">
        <div className="absolute bottom-0 left-3 top-0 w-px bg-line md:left-6">
          <motion.div className="w-px bg-amber" style={{ height: h }} />
        </div>
        {LOOP.map((s, i) => (
          <motion.div key={s.k} className="grid gap-4 border-b border-line py-10 md:grid-cols-[120px_1fr_1.4fr] md:items-baseline" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-15% 0px" }} transition={{ duration: 0.7, ease: [0.22, 0.8, 0.24, 1] }}>
            <span className="t-num text-[13px] text-ink-4">{String(i + 1).padStart(2, "0")}</span>
            <p className="t-display flex items-center gap-4 text-[44px]">
              <Glyph name={s.g} size={26} className="text-ink-3" />
              {s.k}
            </p>
            <p className="t-body text-[17px]">{s.d}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function Honesty() {
  return (
    <section className="grid gap-10 border-t border-line px-5 py-24 md:grid-cols-2 md:px-10">
      <h2 className="t-display text-[40px] md:text-[56px]">
        What we will <em>and will not</em> claim.
      </h2>
      <div className="space-y-6 text-[16px] text-ink-2">
        <p>The station list mirrors the official Stage 1 syllabus published on inaio.in. Only Stage 1 topics are included.</p>
        <p>Every practice question here is original, written for this platform and checked by recomputation. None is presented as a past INAIO question. The real 2026 Stage 1 paper is public, so we link to it rather than copy it.</p>
        <p>Official facts we state: Stage 1 for INAIO 2027 is on 13 December 2026, 10:00 to 12:00, in person, with no AI assistants. The question count and marking scheme have not been published, so our mock uses its own clearly labelled practice scoring.</p>
        <p className="t-label">Meridian is independent and not affiliated with INAIO or ACM India.</p>
      </div>
    </section>
  );
}

/* ---------------------------------------- onboarding ---------------------------------------- */

function PricingTeaser() {
  const tiers = ["free", "pro", "elite"] as const;
  return (
    <section className="border-t border-line px-5 py-24 md:px-10" aria-labelledby="pricing-teaser">
      <div className="grid gap-10 md:grid-cols-[1fr_1.4fr] md:items-end">
        <div>
          <p className="t-label mb-4">Pricing</p>
          <h2 id="pricing-teaser" className="t-display text-[40px] md:text-[56px]">
            Free to learn. <em>Priced for students.</em>
          </h2>
          <p className="t-body mt-5">Every lesson, check and spaced revision is free, forever. Upgrade only when you want unlimited practice, every mock and AI help.</p>
          <Link href="/pricing" className="btn mt-8 min-h-[44px]">
            Compare plans
          </Link>
        </div>
        <ul className="grid gap-px border border-line bg-line sm:grid-cols-3">
          {tiers.map((t) => {
            const p = PLANS[t];
            return (
              <li key={t} className={p.highlight ? "bg-bg-2 p-5" : "bg-bg-1 p-5"}>
                <p className="t-label">{p.rank}</p>
                <p className="t-display mt-1 text-[30px]">{p.name}</p>
                <p className="t-num mt-3 text-[28px] leading-none">{t === "free" ? "₹0" : `₹${p.pass}`}</p>
                <p className="t-label mt-1">{t === "free" ? "forever" : `Stage 1 Pass · or ₹${p.monthly}/mo`}</p>
                <p className="mt-3 text-[13.5px] text-ink-2">{p.tagline}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function Begin() {
  const profile = useStore((s) => s.profile);
  const update = useStore((s) => s.updateProfile);
  const ensureMissions = useStore((s) => s.ensureMissions);
  const [handle, setHandle] = useState(profile.handle === "operator" ? "" : profile.handle); // "operator" is the unset placeholder
  const [exam, setExam] = useState(profile.examDate);
  const [mins, setMins] = useState(profile.dailyMinutes);
  const [err, setErr] = useState<string | null>(null);

  const begin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!handle.trim()) return setErr("Choose a call sign. It is how Meridian greets you, and what appears if you join the leaderboard.");
    const next = { ...profile, handle: handle.trim(), examDate: exam, dailyMinutes: Number(mins), onboarded: true };
    const v = ProfileSchema.safeParse(next);
    if (!v.success) return setErr(v.error.issues[0]?.message ?? "Check your details");
    update(next);
    ensureMissions();
    window.scrollTo(0, 0);
  };

  return (
    <section id="begin" className="border-t border-line px-5 py-24 md:px-10">
      <div className="grid gap-12 md:grid-cols-[1fr_1fr]">
        <div>
          <p className="t-label mb-4">Begin</p>
          <h2 className="t-display text-[48px] md:text-[72px]">
            Take your <em>station.</em>
          </h2>
          <p className="t-body mt-5">Guest mode keeps everything in this browser, works offline, and can be exported at any time. Sign in later to sync across devices.</p>
        </div>
        <form onSubmit={begin} className="panel space-y-5 p-6 md:p-8" aria-label="Create guest profile">
          <span aria-hidden className="ticks pointer-events-none absolute -inset-[5px]" />
          <div>
            <label htmlFor="handle" className="t-label mb-2 block">
              Call sign
            </label>
            <input id="handle" className="field-input" value={handle} onChange={(e) => setHandle(e.target.value)} placeholder="e.g. vega_07" maxLength={24} aria-required="true" autoComplete="nickname" />
            <p className="mt-1.5 text-[12.5px] text-ink-3">2 to 24 letters, numbers, dots, dashes or underscores. No real name needed.</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="exam" className="t-label mb-2 block">
                Exam date
              </label>
              <input id="exam" type="date" className="field-input" value={exam} onChange={(e) => setExam(e.target.value)} />
            </div>
            <div>
              <label htmlFor="mins" className="t-label mb-2 block">
                Daily minutes
              </label>
              <select id="mins" className="field-input" value={mins} onChange={(e) => setMins(Number(e.target.value))}>
                {[20, 30, 45, 60, 90, 120].map((m) => (
                  <option key={m} value={m}>
                    {m} minutes
                  </option>
                ))}
              </select>
            </div>
          </div>
          {err && (
            <p role="alert" className="text-[14px] text-rust">
              {err}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button className="btn btn-primary min-h-[44px]" data-testid="begin-guest">
              Start free
            </button>
            {cloudEnabled() && (
              <Link href="/auth" className="btn btn-ghost">
                Sign in instead
              </Link>
            )}
          </div>
          <p className="text-[12.5px] text-ink-3">
            By continuing you accept the{" "}
            <Link href="/terms" className="underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline">
              Privacy Policy
            </Link>
            .
          </p>
        </form>
      </div>
    </section>
  );
}
