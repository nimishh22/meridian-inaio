"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { create } from "zustand";
import { TOPICS } from "@/content/syllabus";
import { useStore } from "@/lib/store";
import { localAnswer, type CompanionContext, type CompanionReply } from "@/lib/companion";
import { Glyph } from "../glyphs";
import { cx, Tex } from "../ui";
import { PRIMARY, SECONDARY } from "./nav";

/* ------------------------------------------- companion state ------------------------------------------- */

interface CompanionStore {
  open: boolean;
  ctx: CompanionContext;
  seed?: string;
  show: (ctx?: CompanionContext, seed?: string) => void;
  hide: () => void;
}
export const useCompanion = create<CompanionStore>((set) => ({
  open: false,
  ctx: {},
  show: (ctx = {}, seed) => set({ open: true, ctx, seed }),
  hide: () => set({ open: false, seed: undefined }),
}));

/* ------------------------------------------- command index ------------------------------------------- */

export function CommandIndex({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const notes = useStore((s) => s.notes);
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const items = useMemo(() => {
    const all = [
      ...PRIMARY.map((n) => ({ kind: "Go", label: n.label, href: n.href, hint: n.idx })),
      ...SECONDARY.map((n) => ({ kind: "Go", label: n.label, href: n.href, hint: n.note })),
      ...TOPICS.map((t) => ({ kind: "Station", label: `${t.code} ${t.title}`, href: `/field/${t.id}`, hint: t.group })),
      ...TOPICS.map((t) => ({ kind: "Drill", label: `Drill ${t.title}`, href: `/drill?topic=${t.id}`, hint: t.code })),
      ...notes.map((n) => ({ kind: n.kind === "formula" ? "Formula" : "Note", label: n.title, href: `/archive?note=${n.id}`, hint: "Archive" })),
      { kind: "Do", label: "Start a short mock exam", href: "/chamber", hint: "45 min" },
      { kind: "Do", label: "Generate study plan", href: "/calendar", hint: "Calendar" },
      { kind: "Do", label: "Export my data", href: "/operator#data", hint: "JSON" },
      { kind: "Read", label: "Terms of Service", href: "/terms", hint: "" },
      { kind: "Read", label: "Privacy Policy", href: "/privacy", hint: "" },
    ];
    const s = q.trim().toLowerCase();
    if (!s) return all.slice(0, 14);
    return all.filter((x) => (x.label + " " + x.hint).toLowerCase().includes(s)).slice(0, 14);
  }, [q, notes]);

  useEffect(() => {
    if (open) {
      setQ("");
      setI(0);
      setTimeout(() => input.current?.focus(), 30);
    }
  }, [open]);

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-start justify-center bg-bg/85 px-4 pt-[12vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} data-lenis-prevent>
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command index"
            initial={{ y: -12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -12, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="panel w-full max-w-xl overflow-hidden bg-bg-1"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Glyph name="search" size={16} className="text-ink-3" />
              <input
                ref={input}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setI(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") setI((v) => Math.min(items.length - 1, v + 1));
                  if (e.key === "ArrowUp") setI((v) => Math.max(0, v - 1));
                  if (e.key === "Enter" && items[i]) go(items[i].href);
                  if (e.key === "Escape") onClose();
                }}
                placeholder="Jump to a station, page or note"
                className="h-14 flex-1 bg-transparent text-[16px] outline-none placeholder:text-ink-4"
                aria-label="Search"
              />
              <kbd className="t-label">esc</kbd>
            </div>
            <ul className="max-h-[50vh] overflow-y-auto py-1" role="listbox">
              {items.map((it, k) => (
                <li key={it.kind + it.href + it.label} role="option" aria-selected={k === i}>
                  <button onMouseEnter={() => setI(k)} onClick={() => go(it.href)} className={cx("flex w-full items-center gap-3 px-4 py-2.5 text-left", k === i && "bg-bg-2")}>
                    <span className="t-label w-16">{it.kind}</span>
                    <span className="flex-1 text-[14.5px]">{it.label}</span>
                    <span className="t-label">{it.hint}</span>
                  </button>
                </li>
              ))}
              {!items.length && <li className="px-4 py-6 text-[14px] text-ink-3">No matches.</li>}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------- companion drawer ------------------------------------------- */

type Msg = { role: "user" | "assistant"; content: string; source?: "ai" | "local"; refs?: CompanionReply["refs"]; note?: { kind: "upgrade" | "info"; text: string } };

export function CompanionDrawer() {
  const { open, ctx, seed, hide } = useCompanion();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && seed) void send(seed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, seed]);
  useEffect(() => {
    // scrollIntoView returns a Promise in newer browsers; never return it from an effect.
    end.current?.scrollIntoView({ block: "end" });
  }, [msgs, busy]);

  async function send(message: string) {
    if (!message.trim() || busy) return;
    const history = msgs.slice(-6).map((m) => ({ role: m.role, content: m.content }));
    setMsgs((m) => [...m, { role: "user", content: message }]);
    setText("");
    setBusy(true);
    let reply: CompanionReply;
    let note: Msg["note"];
    try {
      const r = await fetch("/api/companion", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message, ...ctx, history }) });
      if (r.ok) reply = await r.json();
      else {
        // Guests, free tier, exhausted quota or outages: answer from the bundled library and say why.
        const err = (await r.json().catch(() => ({}))) as { error?: string; message?: string };
        reply = localAnswer(ctx, message);
        note = { kind: err.error === "signin" || err.error === "upgrade" ? "upgrade" : "info", text: err.message ?? "The AI companion is unavailable. Answering from the lesson library." };
      }
    } catch {
      reply = localAnswer(ctx, message); // offline: answer from the bundled lesson library
    }
    setMsgs((m) => [...m, { role: "assistant", content: reply.text, source: reply.source, refs: reply.refs, note }]);
    setBusy(false);
  }

  const quick = ctx.questionId ? ["Give me a hint", "Why was my answer wrong?", "Explain the idea differently"] : ["Explain this topic simply", "What are the common mistakes?", "Show me a worked example"];

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          role="dialog"
          aria-label="Learning companion"
          data-lenis-prevent
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 320, damping: 36 }}
          className="fixed bottom-0 right-0 top-0 z-[75] flex w-full max-w-md flex-col border-l border-line bg-bg-1"
        >
          <div className="flex h-14 items-center gap-3 border-b border-line px-5">
            <Glyph name="companion" size={16} />
            <p className="t-label !text-ink">Companion</p>
            <p className="t-label">Explains, hints, never invents exam facts</p>
            <button onClick={hide} className="ml-auto text-ink-3 hover:text-ink" aria-label="Close companion">
              <Glyph name="close" size={16} />
            </button>
          </div>
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
            {!msgs.length && (
              <div className="space-y-3 text-[14.5px] text-ink-3">
                <p>Ask about any Stage 1 concept, or open me from a question for hints and mistake analysis.</p>
                <p className="t-label">AI answers are part of Pro and Elite. Everyone gets instant answers from the lesson library.</p>
              </div>
            )}
            {msgs.map((m, k) => (
              <div key={k} className={cx(m.role === "user" ? "ml-10 border-l-2 border-amber pl-3" : "")}>
                {m.note && (
                  <p className="mb-2 border-l-2 border-amber pl-3 text-[13px] text-ink-2">
                    {m.note.text}{" "}
                    {m.note.kind === "upgrade" && (
                      <Link href="/pricing" onClick={hide} className="underline">
                        See plans
                      </Link>
                    )}
                  </p>
                )}
                {m.role === "assistant" && <p className="t-label mb-1.5">{m.source === "ai" ? "Companion" : "Library (offline)"}</p>}
                <div className="text-[14.5px] leading-relaxed text-ink-2">
                  <Tex>{m.content}</Tex>
                </div>
                {m.refs && m.refs.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.refs.map((r) => (
                      <Link key={r.href} href={r.href} onClick={hide} className="chip">
                        {r.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && <div className="skeleton h-16" />}
            <div ref={end} />
          </div>
          <div className="border-t border-line p-4">
            <div className="mb-3 flex flex-wrap gap-1.5">
              {quick.map((x) => (
                <button key={x} className="chip" onClick={() => send(x)}>
                  {x}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void send(text);
              }}
              className="flex gap-2"
            >
              <input value={text} onChange={(e) => setText(e.target.value)} className="field-input" placeholder="Ask a question" aria-label="Message the companion" maxLength={2000} />
              <button className="btn btn-primary" disabled={busy || !text.trim()}>
                Send
              </button>
            </form>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
