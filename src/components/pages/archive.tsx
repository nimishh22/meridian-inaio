"use client";

import { useCan } from "@/lib/entitlements";
import { UpgradeCard } from "../billing/upgrade";
import { getQuestion } from "@/lib/bank";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { TOPICS, TOPIC_BY_ID } from "@/content/syllabus";
import { useStore } from "@/lib/store";
import { NoteFormSchema } from "@/lib/schema";
import type { Note } from "@/lib/types";
import type { Question } from "@/content/types";
import { Hydrated } from "../gate";
import { Glyph } from "../glyphs";
import { cx, Empty, Label, PageHead, Panel, Tex } from "../ui";

export function ArchiveView() {
  return (
    <Hydrated>
      <Inner />
    </Hydrated>
  );
}

type Tab = "notes" | "formulas" | "questions" | "lessons";

function Inner() {
  const s = useStore();
  const params = useSearchParams();
  const canArchive = useCan("archive");
  const [tab, setTab] = useState<Tab>("notes");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Note | "new" | null>(null);
  const del = useStore((x) => x.deleteNote);
  const toggleBookmark = useStore((x) => x.toggleBookmark);

  useEffect(() => {
    const id = params.get("note");
    const n = id && s.notes.find((x) => x.id === id);
    if (n) {
      setTab(n.kind === "formula" ? "formulas" : "notes");
      setEditing(n);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const needle = q.trim().toLowerCase();
  const match = (txt: string) => !needle || txt.toLowerCase().includes(needle);
  const notes = s.notes.filter((n) => n.kind === (tab === "formulas" ? "formula" : "note") && match(n.title + " " + n.body + " " + (n.topicId ? TOPIC_BY_ID[n.topicId]?.title : "")));
  const qs = s.bookmarks.questions.map((id) => getQuestion(id)).filter((x): x is Question => !!x && match(x.prompt + TOPIC_BY_ID[x.topic].title));
  const ls = s.bookmarks.lessons.map((id) => TOPIC_BY_ID[id]).filter((x) => x && match(x.title));
  const counts = { notes: s.notes.filter((n) => n.kind === "note").length, formulas: s.notes.filter((n) => n.kind === "formula").length, questions: s.bookmarks.questions.length, lessons: s.bookmarks.lessons.length };

  return (
    <div>
      <PageHead index="09" kicker="Archive · Personal knowledge base" title={<>Archive.</>}>
        Notes, formula cards and everything you bookmarked, searchable in one place. Save insights directly from any explanation.
      </PageHead>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-1.5" role="tablist">
          {(["notes", "formulas", "questions", "lessons"] as Tab[]).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} data-active={tab === t} className="chip" onClick={() => setTab(t)}>
              {t} <span className="text-ink-4">{counts[t]}</span>
            </button>
          ))}
        </div>
        <div className="relative ml-auto w-full max-w-xs">
          <Glyph name="search" size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
          <input className="field-input !pl-9" placeholder="Search the archive" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search archive" />
        </div>
        {(tab === "notes" || tab === "formulas") && canArchive && (
          <button className="btn btn-primary btn-sm min-h-[44px]" onClick={() => setEditing("new")} data-testid="new-note">
            <Glyph name="plus" size={13} /> New {tab === "formulas" ? "formula" : "note"}
          </button>
        )}
      </div>

      {(tab === "notes" || tab === "formulas") && !canArchive && (
        <UpgradeCard feature="archive" title="Notes and formula cards are part of Navigator" className="mb-8">
          Write notes linked to stations, save formulas from lessons and insights from explanations, and search them all. Bookmarks stay free.
        </UpgradeCard>
      )}
      {editing && canArchive && <Editor note={editing === "new" ? null : editing} kind={tab === "formulas" ? "formula" : "note"} onClose={() => setEditing(null)} />}

      {(tab === "notes" || tab === "formulas") &&
        (notes.length ? (
          <div className="columns-1 gap-4 md:columns-2 xl:columns-3">
            {notes.map((n) => (
              <article key={n.id} className="panel mb-4 break-inside-avoid p-5" data-testid="note-card">
                <div className="flex items-start gap-2">
                  <Glyph name={n.kind === "formula" ? "formula" : "note"} size={16} className="mt-1 shrink-0 text-ink-3" />
                  <h3 className="flex-1 text-[16px] text-ink">{n.title}</h3>
                  <button className="text-ink-4 hover:text-ink" onClick={() => setEditing(n)} aria-label="Edit">
                    <Glyph name="edit" size={14} />
                  </button>
                  <button className="text-ink-4 hover:text-rust" onClick={() => del(n.id)} aria-label="Delete">
                    <Glyph name="trash" size={14} />
                  </button>
                </div>
                <div className="mt-3 text-[14px] leading-relaxed text-ink-2">
                  <Tex>{n.body.length > 600 ? n.body.slice(0, 600) + "…" : n.body}</Tex>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  {n.topicId ? (
                    <Link href={`/field/${n.topicId}`} className="t-label hover:text-ink">
                      {TOPIC_BY_ID[n.topicId]?.code} {TOPIC_BY_ID[n.topicId]?.title}
                    </Link>
                  ) : (
                    <span />
                  )}
                  <span className="t-label">{new Date(n.updatedAt).toLocaleDateString("en-IN")}</span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <Empty title={needle ? "No matches." : tab === "formulas" ? "No formula cards yet." : "No notes yet."}>{tab === "formulas" ? "Save formulas from any lesson, or write your own." : "Save insights from explanations, or write your own notes linked to stations."}</Empty>
        ))}

      {tab === "questions" &&
        (qs.length ? (
          <Panel className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <Label>Bookmarked questions</Label>
              <Link href="/drill?mode=bookmarks" className="btn btn-sm">
                Drill these
              </Link>
            </div>
            <ul className="divide-y divide-line">
              {qs.map((x) => (
                <li key={x.id} className="grid grid-cols-[56px_1fr_auto] items-center gap-3 py-3">
                  <span className="t-num text-[11px] text-ink-4">{TOPIC_BY_ID[x.topic].code}</span>
                  <span className="truncate text-[14px] text-ink-2">{x.prompt.replace(/\$/g, "")}</span>
                  <button className="t-label hover:text-rust" onClick={() => toggleBookmark("questions", x.id)}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
        ) : (
          <Empty title="No bookmarked questions.">Use the bookmark button on any question to keep it here.</Empty>
        ))}

      {tab === "lessons" &&
        (ls.length ? (
          <div className="grid gap-3 md:grid-cols-3">
            {ls.map((t) => (
              <Link key={t.id} href={`/field/${t.id}`} className="panel block p-5 hover:bg-bg-2">
                <span className="t-num text-[11px] text-ink-4">{t.code}</span>
                <p className="t-display mt-1 text-[24px]">{t.title}</p>
              </Link>
            ))}
          </div>
        ) : (
          <Empty title="No saved lessons.">Press Save at the top of any lesson.</Empty>
        ))}
    </div>
  );
}

function Editor({ note, kind, onClose }: { note: Note | null; kind: "note" | "formula"; onClose: () => void }) {
  const save = useStore((x) => x.saveNote);
  type F = z.input<typeof NoteFormSchema>;
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<F>({ resolver: zodResolver(NoteFormSchema), defaultValues: { title: note?.title ?? "", body: note?.body ?? "", kind: note?.kind ?? kind, topicId: note?.topicId ?? "" } });
  const body = watch("body");
  const preview = useMemo(() => body, [body]);
  return (
    <Panel className="mb-8 p-5 md:p-6" ticks>
      <form
        onSubmit={handleSubmit((v) => {
          save({ id: note?.id, title: v.title, body: v.body, kind: v.kind, topicId: v.topicId || undefined });
          onClose();
        })}
        className="grid gap-4 md:grid-cols-2"
      >
        <div className="space-y-3">
          <input className="field-input" placeholder="Title" {...register("title")} aria-label="Title" />
          {errors.title && <p className="text-[13px] text-rust">{errors.title.message}</p>}
          <textarea className="field-input min-h-[180px] font-mono !text-[13.5px]" placeholder="Write here. Use $...$ for maths, e.g. $a^2 + b^2 = c^2$" {...register("body")} aria-label="Body" />
          <div className="grid grid-cols-2 gap-2">
            <select className="field-input" {...register("kind")} aria-label="Kind">
              <option value="note">Note</option>
              <option value="formula">Formula card</option>
            </select>
            <select className="field-input" {...register("topicId")} aria-label="Linked station">
              <option value="">No station</option>
              {TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.code} {t.title}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button className="btn btn-primary btn-sm" data-testid="save-note">
              Save
            </button>
            <button type="button" className="btn btn-sm" onClick={onClose}>
              Cancel
            </button>
          </div>
        </div>
        <div className={cx("border border-line p-4")}>
          <Label>Preview</Label>
          <div className="mt-3 text-[14.5px] leading-relaxed text-ink-2">
            <Tex>{preview || "Nothing yet."}</Tex>
          </div>
        </div>
      </form>
    </Panel>
  );
}
