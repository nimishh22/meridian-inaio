"use client";

import { AnimatePresence, motion } from "motion/react";
import { useToasts } from "@/lib/toast";
import { Glyph } from "../glyphs";
import { cx } from "../ui";

export function Toaster() {
  const { list, dismiss } = useToasts();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-[85] flex flex-col items-center gap-2 px-4" aria-live="polite">
      <AnimatePresence>
        {list.map((t) => (
          <motion.div
            key={t.id}
            role={t.tone === "error" ? "alert" : "status"}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={cx("panel pointer-events-auto flex w-full max-w-md items-start gap-3 border-l-2 p-4", t.tone === "success" ? "border-l-teal" : t.tone === "error" ? "border-l-rust" : "border-l-amber")}
            data-testid={`toast-${t.tone}`}
          >
            <Glyph name={t.tone === "success" ? "check" : t.tone === "error" ? "cross" : "signal"} size={16} className={cx("mt-0.5 shrink-0", t.tone === "success" ? "text-teal" : t.tone === "error" ? "text-rust" : "text-amber")} />
            <div className="min-w-0 flex-1">
              <p className="text-[15px] text-ink">{t.title}</p>
              {t.body && <p className="mt-0.5 text-[13.5px] text-ink-2">{t.body}</p>}
            </div>
            <button onClick={() => dismiss(t.id)} className="flex h-8 w-8 shrink-0 items-center justify-center text-ink-3 hover:text-ink" aria-label="Dismiss">
              <Glyph name="close" size={13} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
