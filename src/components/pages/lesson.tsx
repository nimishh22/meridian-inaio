"use client";

import { can } from "@/lib/plans";
import { getQuestion, standaloneFor, useBankVersion } from "@/lib/bank";
import { useTier } from "@/lib/entitlements";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll } from "motion/react";
import { LESSON_BY_TOPIC } from "@/content/lessons";
import { SECTORS, TOPICS, TOPIC_BY_ID } from "@/content/syllabus";
import type { Block, WorkedExample } from "@/content/types";
import { useStore } from "@/lib/store";
import { grade, TIERS } from "@/lib/engine/core";
import { topicSnapshot } from "@/lib/engine/analysis";
import { Demo } from "../demos";
import { Glyph } from "../glyphs";
import { Hydrated } from "../gate";
import { QuestionInput, QuestionPrompt, type Response } from "../question";
import { useCompanion } from "../shell/overlays";
import { cx, Label, Meter, Panel, Tex } from "../ui";

export function LessonView({ id }: { id: string }) {
  return (
    <Hydrated>
      <Inner id={id} />
    </Hydrated>
  );
}

function Inner({ id }: { id: string }) {
  const t = TOPIC_BY_ID[id];
  const L = LESSON_BY_TOPIC[id];
  const s = useStore();
  const complete = useStore((x) => x.completeLesson);
  const toggleBookmark = useStore((x) => x.toggleBookmark);
  const saveNote = useStore((x) => x.saveNote);
  const showCompanion = useCompanion((x) => x.show);
  const tier = useTier();
  const canArchive = can(tier, "archive");
  useBankVersion();
  const done = !!s.lessons[id];
  const bookmarked = s.bookmarks.lessons.includes(id);
  const snap = topicSnapshot(s).find((x) => x.topic.id === id)!;
  const idx = TOPICS.findIndex((x) => x.id === id);
  const next = TOPICS[idx + 1];
  const article = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: article, offset: ["start 80px", "end end"] });
  const [savedF, setSavedF] = useState<string[]>([]);
  const sections = ["Objectives", ...L.sections.map((x) => x.title), "Worked examples", "Formulas", "Common mistakes", "Knowledge check"];

  return (
    <div className="pt-6 md:pt-10">
      {/* header */}
      <header className="grid gap-8 border-b border-line pb-10 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="t-label mb-5 flex flex-wrap items-center gap-3">
            <Link href="/field" className="hover:text-ink">
              Field
            </Link>
            <span className="h-px w-6 bg-line-2" />
            {SECTORS[t.sector].index} {SECTORS[t.sector].title}
            <span className="h-px w-6 bg-line-2" />
            {t.group}
          </p>
          <div className="flex items-start gap-5">
            <span className="t-num mt-3 hidden text-[18px] text-ink-4 sm:block">{t.code}</span>
            <h1 className="t-display text-[48px] md:text-[88px]">{t.title}</h1>
          </div>
          <p className="t-body mt-4 text-[18px]">{t.blurb}</p>
          <p className="t-label mt-4">Official syllabus: {t.subtopics.join(" · ")}</p>
        </div>
        <div className="flex flex-col gap-3 md:items-end">
          <div className="flex gap-6">
            <div>
              <Label>Reading</Label>
              <p className="t-num mt-1 text-[22px]">{L.minutes} min</p>
            </div>
            <div>
              <Label>Mastery</Label>
              <p className="t-num mt-1 text-[22px]">{Math.round(snap.mastery * 100)}%</p>
            </div>
            <div>
              <Label>Tier</Label>
              <p className="mt-1 text-[16px]">{TIERS[snap.tier]}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button className={cx("btn btn-sm", bookmarked && "!text-amber")} onClick={() => toggleBookmark("lessons", id)} aria-pressed={bookmarked}>
              <Glyph name="bookmark" size={13} /> {bookmarked ? "Saved" : "Save"}
            </button>
            <button className="btn btn-sm" onClick={() => showCompanion({ topicId: id })}>
              <Glyph name="companion" size={13} /> Ask
            </button>
            <Link href={`/drill?topic=${id}`} className="btn btn-sm">
              Drill
            </Link>
          </div>
        </div>
      </header>

      <div className="grid gap-10 pt-10 lg:grid-cols-[200px_minmax(0,1fr)_240px]">
        {/* progress rail */}
        <aside className="hidden lg:block">
          <nav className="sticky top-24" aria-label="Lesson sections">
            <div className="relative pl-4">
              <div className="absolute bottom-0 left-0 top-0 w-px bg-line">
                <motion.div className="w-px origin-top bg-amber" style={{ scaleY: scrollYProgress, height: "100%" }} />
              </div>
              <ol className="space-y-2.5">
                {sections.map((x, i) => (
                  <li key={x}>
                    <a href={`#s-${i}`} className="block text-[13px] leading-snug text-ink-3 hover:text-ink">
                      <span className="t-num mr-2 text-[10px] text-ink-4">{String(i + 1).padStart(2, "0")}</span>
                      {x}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>
        </aside>

        {/* article */}
        <article ref={article} className="prose-lesson min-w-0 max-w-[760px]">
          {t.prereqs.length > 0 && (
            <p className="mb-8 text-[14px] text-ink-3">
              Builds on:{" "}
              {t.prereqs.map((p, i) => (
                <span key={p}>
                  <Link href={`/field/${p}`} className={cx("underline decoration-line-2 underline-offset-4 hover:text-ink", s.lessons[p] && "text-ink-2")}>
                    {TOPIC_BY_ID[p].title}
                  </Link>
                  {i < t.prereqs.length - 1 ? ", " : ""}
                </span>
              ))}
              . Not required, but helpful.
            </p>
          )}

          <Section n={0} title="Objectives">
            <ol className="space-y-3">
              {L.objectives.map((o, i) => (
                <li key={o} className="flex gap-4">
                  <span className="t-num pt-1 text-[12px] text-ink-4">{String.fromCharCode(97 + i)}</span>
                  <span>
                    <Tex>{o}</Tex>
                  </span>
                </li>
              ))}
            </ol>
          </Section>

          {L.sections.map((sec, i) => (
            <Section key={sec.title} n={i + 1} title={sec.title}>
              {sec.blocks.map((b, k) => (
                <BlockView key={k} b={b} />
              ))}
            </Section>
          ))}

          <Section n={L.sections.length + 1} title="Worked examples">
            {L.examples.map((ex) => (
              <Example key={ex.title} ex={ex} />
            ))}
          </Section>

          <Section n={L.sections.length + 2} title="Formulas">
            <div className="grid gap-2">
              {L.formulas.map((f) => (
                <div key={f.name} className="grid items-center gap-3 border border-line p-4 sm:grid-cols-[180px_1fr_auto]">
                  <span className="t-label">{f.name}</span>
                  <Tex block>{f.tex}</Tex>
                  {canArchive ? (
                    <button
                      className="chip min-h-[36px]"
                      disabled={savedF.includes(f.name)}
                      onClick={() => {
                        saveNote({ kind: "formula", title: f.name, body: `$${f.tex}$`, topicId: id });
                        setSavedF((x) => [...x, f.name]);
                      }}
                    >
                      {savedF.includes(f.name) ? "Saved" : "Save"}
                    </button>
                  ) : (
                    <Link href="/pricing?plan=pro" className="chip min-h-[36px]" title="Formula cards are part of Navigator">
                      Save <span className="!text-amber">Pro</span>
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </Section>

          <Section n={L.sections.length + 3} title="Common mistakes">
            <ul className="space-y-3">
              {L.mistakes.map((m) => (
                <li key={m} className="flex gap-4">
                  <Glyph name="cross" size={14} className="mt-1.5 shrink-0 text-rust" />
                  <span>
                    <Tex>{m}</Tex>
                  </span>
                </li>
              ))}
            </ul>
          </Section>

          <Section n={L.sections.length + 4} title="Knowledge check" id="check">
            <KnowledgeCheck topicId={id} />
          </Section>

          <Panel className="mt-12 flex flex-wrap items-center gap-4 p-6" ticks>
            <div className="flex-1">
              <p className="t-display text-[28px]">{done ? "Station surveyed." : "Finished reading?"}</p>
              <p className="text-[14px] text-ink-3">{done ? "Lesson complete. Mastery now grows through checks and practice." : "Mark the lesson complete to log it and earn 60 XP. You can only earn this once."}</p>
            </div>
            {!done ? (
              <button className="btn btn-primary" onClick={() => complete(id)} data-testid="complete-lesson">
                Complete lesson
              </button>
            ) : (
              next && (
                <Link href={`/field/${next.id}`} className="btn btn-primary">
                  Next: {next.code} {next.title}
                </Link>
              )
            )}
          </Panel>
        </article>

        {/* right column */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-6">
            <div>
              <Label>Station mastery</Label>
              <Meter value={snap.mastery} className="mt-3" label="Mastery" />
              <p className="t-label mt-2">
                {snap.attempts} answers · {Math.round(snap.accuracy * 100)}% weighted accuracy
              </p>
            </div>
            <div>
              <Label>Practice bank</Label>
              <p className="mt-1 text-[14px] text-ink-2">{standaloneFor(tier, id).length} questions on your plan for this station.</p>
              <Link href={`/drill?topic=${id}`} className="btn btn-sm mt-3">
                Start drill
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Section({ n, title, children, id }: { n: number; title: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="scroll-mt-24 pb-12">
      <span id={`s-${n}`} className="block scroll-mt-24" />
      <motion.h2 className="t-display mb-6 flex items-baseline gap-4 text-[34px] md:text-[42px]" initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10% 0px" }} transition={{ duration: 0.6 }}>
        <span className="t-num text-[12px] text-ink-4">{String(n + 1).padStart(2, "0")}</span>
        {title}
      </motion.h2>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

function BlockView({ b }: { b: Block }) {
  switch (b.kind) {
    case "p":
      return (
        <p>
          <Tex>{b.text}</Tex>
        </p>
      );
    case "h":
      return <h3 className="t-display text-[24px]">{b.text}</h3>;
    case "list":
      return (
        <ul className="space-y-2">
          {b.items.map((x) => (
            <li key={x} className="flex gap-3">
              <span className="mt-[11px] h-px w-3 shrink-0 bg-ink-3" />
              <span>
                <Tex>{x}</Tex>
              </span>
            </li>
          ))}
        </ul>
      );
    case "math":
      return (
        <div className="border-y border-line py-3 text-ink">
          <Tex block>{b.tex}</Tex>
        </div>
      );
    case "callout":
      return (
        <div className="border border-line-2 bg-bg-1 p-5">
          <p className="t-label mb-2 !text-amber">{b.title}</p>
          <p className="!text-[15.5px]">
            <Tex>{b.text}</Tex>
          </p>
        </div>
      );
    case "table":
      return (
        <div className="scroll-x">
          <table className="w-full border-collapse text-[14.5px]">
            <thead>
              <tr>
                {b.head.map((h) => (
                  <th key={h} className="t-label border-b border-line-2 px-3 py-2 text-left font-normal">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, k) => (
                    <td key={k} className={cx("border-b border-line px-3 py-2", k === 0 ? "text-ink" : "text-ink-2")}>
                      <Tex>{c}</Tex>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "demo":
      return (
        <figure>
          <Demo id={b.demo} />
          {b.caption && <figcaption className="t-label -mt-3">{b.caption}</figcaption>}
        </figure>
      );
  }
}

/** Steps are revealed one at a time so the learner can predict the next move before seeing it. */
function Example({ ex }: { ex: WorkedExample }) {
  const [shown, setShown] = useState(0);
  const all = shown >= ex.steps.length;
  return (
    <div className="border border-line p-5 md:p-6">
      <p className="t-label mb-2">{ex.title}</p>
      <p className="!text-ink">
        <Tex>{ex.problem}</Tex>
      </p>
      <ol className="mt-4 space-y-2">
        <AnimatePresence initial={false}>
          {ex.steps.slice(0, shown).map((st, i) => (
            <motion.li key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="flex gap-4">
              <span className="t-num pt-1 text-[11px] text-ink-4">{i + 1}</span>
              <span>
                <Tex>{st}</Tex>
              </span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
      {all ? (
        <p className="mt-4 border-t border-line pt-3 !text-teal">
          <span className="t-label mr-2 !text-teal">Answer</span>
          <Tex>{ex.answer}</Tex>
        </p>
      ) : (
        <div className="mt-4 flex gap-2">
          <button className="btn btn-sm" onClick={() => setShown((n) => n + 1)}>
            Reveal step {shown + 1} of {ex.steps.length}
          </button>
          <button className="btn btn-sm btn-ghost" onClick={() => setShown(ex.steps.length)}>
            Show all
          </button>
        </div>
      )}
    </div>
  );
}

const NO_QUIZZES: { passed: boolean }[] = [];

function KnowledgeCheck({ topicId }: { topicId: string }) {
  const L = LESSON_BY_TOPIC[topicId];
  const submitCheck = useStore((x) => x.submitCheck);
  const history = useStore((x) => x.quizzes[topicId]) ?? NO_QUIZZES;
  const [vals, setVals] = useState<Record<string, Response>>({});
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ score: number; total: number; passed: boolean } | null>(null);
  const t0 = useRef(0);
  useEffect(() => {
    t0.current = Date.now();
  }, []);
  const qs = L.check.map((q) => getQuestion(q)!);
  const ready = qs.every((q) => vals[q.id] !== undefined && vals[q.id] !== null);
  const passedBefore = history.some((h) => h.passed);

  const submit = () => {
    // eslint-disable-next-line react-hooks/purity -- event handler, not render
    const ms = Math.round((Date.now() - t0.current) / qs.length);
    setResult(submitCheck(topicId, qs.map((q) => ({ qid: q.id, response: vals[q.id] ?? null, ms }))));
  };

  return (
    <div className="space-y-6" data-testid="knowledge-check">
      <p className="!text-[15px] text-ink-3">
        Three questions. Pass with two correct. {passedBefore ? "You have passed before; retakes still update mastery." : "First pass earns 40 XP."}
      </p>
      {qs.map((q, i) => (
        <div key={q.id} className="border border-line p-5">
          <QuestionPrompt q={q} index={i} total={qs.length} />
          <div className="mt-5">
            <QuestionInput q={q} value={vals[q.id] ?? null} onChange={(v) => setVals((x) => ({ ...x, [q.id]: v }))} locked={!!result} reveal={!!result} numericText={texts[q.id] ?? ""} onNumericText={(v) => setTexts((x) => ({ ...x, [q.id]: v }))} />
          </div>
          {result && (
            <p className={cx("mt-4 !text-[15px]", grade(q, vals[q.id]) ? "!text-teal" : "!text-ink-2")}>
              <span className="t-label mr-2">{grade(q, vals[q.id]) ? "Correct" : "Explanation"}</span>
              <Tex>{q.explanation}</Tex>
            </p>
          )}
        </div>
      ))}
      {!result ? (
        <button className="btn btn-primary" disabled={!ready} onClick={submit} data-testid="submit-check">
          Submit check
        </button>
      ) : (
        <div className="flex flex-wrap items-center gap-4">
          <p className={cx("t-display text-[32px]", result.passed ? "text-teal" : "text-rust")}>
            {result.score}/{result.total} · {result.passed ? "Verified." : "Not yet."}
          </p>
          <button
            className="btn btn-sm"
            onClick={() => {
              setResult(null);
              setVals({});
              setTexts({});
              t0.current = Date.now();
            }}
          >
            Retake
          </button>
        </div>
      )}
    </div>
  );
}
