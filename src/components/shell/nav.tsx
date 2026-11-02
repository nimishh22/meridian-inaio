"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useStore } from "@/lib/store";
import { activeDays, levelInfo, streakInfo, totalXp } from "@/lib/engine/core";
import { Glyph } from "../glyphs";
import { Avatar } from "../avatar";
import { cx } from "../ui";

export const PRIMARY = [
  { href: "/", label: "Bridge", glyph: "bridge", idx: "01" },
  { href: "/field", label: "Field", glyph: "field", idx: "02" },
  { href: "/drill", label: "Drill", glyph: "drill", idx: "03" },
  { href: "/recall", label: "Recall", glyph: "recall", idx: "04" },
  { href: "/chamber", label: "Chamber", glyph: "chamber", idx: "05" },
  { href: "/log", label: "Log", glyph: "log", idx: "06" },
] as const;

export const SECONDARY = [
  { href: "/trials", label: "Trials", glyph: "trials", note: "Challenge modes" },
  { href: "/focus", label: "Focus", glyph: "focus", note: "Timed deep work" },
  { href: "/calendar", label: "Calendar", glyph: "calendar", note: "Study plan" },
  { href: "/archive", label: "Archive", glyph: "archive", note: "Notes and bookmarks" },
  { href: "/crew", label: "Crew", glyph: "crew", note: "Optional social" },
  { href: "/operator", label: "Operator", glyph: "operator", note: "Profile and settings" },
] as const;

const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));

export function TopRail({ onCommand, onCompanion }: { onCommand: () => void; onCompanion: () => void }) {
  const path = usePathname();
  const hydrated = useStore((s) => s.hydrated);
  const xp = useStore((s) => totalXp(s));
  const avatar = useStore((s) => s.profile.avatar);
  const handle = useStore((s) => s.profile.handle);
  const streak = useStore((s) => streakInfo(activeDays(s.xp, s.attempts)).current);
  const lv = levelInfo(xp);
  const [more, setMore] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/95 backdrop-blur-[2px]">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-4 px-4 md:px-8">
        <Link href="/" className="group flex items-center gap-3" aria-label="Meridian home">
          <MeridianMark />
          <span className="hidden font-mono text-[11px] tracking-[0.28em] text-ink sm:inline">MERIDIAN</span>
        </Link>
        <span className="hidden h-5 w-px bg-line lg:block" />
        <nav aria-label="Primary" className="hidden flex-1 items-center gap-1 lg:flex">
          {PRIMARY.map((n) => {
            const on = isActive(path, n.href);
            return (
              <Link key={n.href} href={n.href} data-cursor="nav" aria-current={on ? "page" : undefined} className={cx("relative flex h-14 items-center gap-2 px-3 font-mono text-[10.5px] uppercase tracking-[0.14em] transition-colors", on ? "text-ink" : "text-ink-3 hover:text-ink")}>
                <span className="text-ink-4">{n.idx}</span>
                {n.label}
                {on && <motion.span layoutId="rail-underline" className="absolute inset-x-3 bottom-[-1px] h-px bg-amber" transition={{ type: "spring", stiffness: 380, damping: 34 }} />}
              </Link>
            );
          })}
          <div className="relative">
            <button onClick={() => setMore((v) => !v)} aria-expanded={more} className="flex h-14 items-center gap-2 px-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-3 hover:text-ink">
              <span className="text-ink-4">07</span>More
            </button>
            <AnimatePresence>
              {more && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="panel absolute left-0 top-[52px] w-64 p-1"
                  onMouseLeave={() => setMore(false)}
                >
                  {SECONDARY.map((n) => (
                    <Link key={n.href} href={n.href} onClick={() => setMore(false)} className={cx("flex items-center gap-3 px-3 py-2.5 hover:bg-bg-2", isActive(path, n.href) && "bg-bg-2")}>
                      <Glyph name={n.glyph} size={16} className="text-ink-3" />
                      <span className="text-[14px]">{n.label}</span>
                      <span className="t-label ml-auto">{n.note}</span>
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <button onClick={onCommand} className="hidden h-8 items-center gap-2 border border-line px-2.5 text-ink-3 hover:text-ink md:flex" aria-label="Open command index">
            <Glyph name="search" size={14} />
            <span className="t-label">Index</span>
            <kbd className="t-label border border-line px-1">⌘K</kbd>
          </button>
          <button onClick={onCompanion} className="flex h-8 w-8 items-center justify-center border border-line text-ink-3 hover:text-ink" aria-label="Open learning companion" data-cursor="Companion">
            <Glyph name="companion" size={15} />
          </button>
          {hydrated ? (
            <Link href="/operator" className="flex items-center gap-3 pl-1" aria-label={`Operator ${handle}, level ${lv.level}`}>
              <div className="hidden text-right sm:block">
                <p className="t-num text-[12px] leading-none text-ink">
                  LV {lv.level} <span className="text-ink-4">/</span> <span className="text-amber">{xp.toLocaleString()} XP</span>
                </p>
                <div className="mt-1.5 flex items-center justify-end gap-2">
                  <span className="t-label !text-[9px]">{streak}d streak</span>
                  <span className="relative block h-[3px] w-20 bg-line">
                    <span className="absolute inset-y-0 left-0 bg-amber transition-[width] duration-700" style={{ width: `${lv.progress * 100}%` }} />
                  </span>
                </div>
              </div>
              <Avatar config={avatar} size={34} />
            </Link>
          ) : (
            <div className="skeleton h-[34px] w-[120px]" />
          )}
        </div>
      </div>
    </header>
  );
}

export function BottomBar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <>
      <nav aria-label="Primary mobile" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-line bg-bg pb-[env(safe-area-inset-bottom)] lg:hidden">
        {PRIMARY.slice(0, 5).map((n) => {
          const on = isActive(path, n.href);
          return (
            <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined} className={cx("flex h-14 flex-col items-center justify-center gap-1", on ? "text-ink" : "text-ink-3")}>
              <Glyph name={n.glyph} size={18} />
              <span className="font-mono text-[8.5px] uppercase tracking-[0.12em]">{n.label}</span>
              {on && <span className="absolute top-0 h-px w-8 bg-amber" />}
            </Link>
          );
        })}
        <button onClick={() => setOpen(true)} className="flex h-14 flex-col items-center justify-center gap-1 text-ink-3" aria-label="More destinations">
          <Glyph name="menu" size={18} />
          <span className="font-mono text-[8.5px] uppercase tracking-[0.12em]">More</span>
        </button>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 bg-bg/80 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 34 }}
              className="absolute inset-x-0 bottom-0 border-t border-line bg-bg-1 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="t-label mb-3">Destinations</p>
              <div className="grid grid-cols-2 gap-1">
                {[PRIMARY[5], ...SECONDARY].map((n) => (
                  <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="flex items-center gap-3 border border-line px-3 py-3">
                    <Glyph name={n.glyph} size={16} className="text-ink-3" />
                    <span className="text-[14px]">{n.label}</span>
                  </Link>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function MeridianMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden className="text-ink">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 1.5v21" />
      <path d="M12 2a10 10 0 0 1 0 20" stroke="var(--amber)" />
      <circle cx="12" cy="8.5" r="1.4" fill="var(--amber)" stroke="none" />
    </svg>
  );
}
