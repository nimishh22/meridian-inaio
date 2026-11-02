"use client";

import katex from "katex";
import { memo, useMemo } from "react";
import { Glyph } from "./glyphs";

export function cx(...a: (string | false | null | undefined)[]) {
  return a.filter(Boolean).join(" ");
}

/* --------------------------------------------- Tex --------------------------------------------- */

function renderTex(src: string, display = false) {
  try {
    return katex.renderToString(src, { displayMode: display, throwOnError: false, output: "html", strict: "ignore" });
  } catch {
    return src;
  }
}

/** Renders text with inline $...$ math. Newlines are preserved for code-like prompts. */
export const Tex = memo(function Tex({ children, className, block }: { children: string; className?: string; block?: boolean }) {
  const html = useMemo(() => {
    if (block) return renderTex(children, true);
    const parts = children.split(/(\$[^$]+\$)/g);
    return parts
      .map((p) => (p.startsWith("$") && p.endsWith("$") && p.length > 2 ? renderTex(p.slice(1, -1)) : escapeHtml(p)))
      .join("");
  }, [children, block]);
  return <span className={cx(className, !block && "whitespace-pre-line")} dangerouslySetInnerHTML={{ __html: html }} />;
});

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/* --------------------------------------------- layout --------------------------------------------- */

export function PageHead({ index, kicker, title, children, aside }: { index: string; kicker: string; title: React.ReactNode; children?: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <header className="relative grid gap-6 pb-10 pt-6 md:grid-cols-[1fr_auto] md:items-end md:pb-14 md:pt-10">
      <div>
        <p className="t-label mb-5 flex items-center gap-3">
          <span className="text-ink-2">{index}</span>
          <span className="inline-block h-px w-8 bg-line-2" />
          {kicker}
        </p>
        <h1 className="t-display text-[44px] text-ink sm:text-[64px] md:text-[84px]">{title}</h1>
        {children && <div className="t-body mt-5 text-[17px]">{children}</div>}
      </div>
      {aside && <div className="md:pb-2">{aside}</div>}
    </header>
  );
}

export function Panel({ children, className, ticks, as: As = "section", ...rest }: { children: React.ReactNode; className?: string; ticks?: boolean; as?: "section" | "div" | "article" } & React.HTMLAttributes<HTMLElement>) {
  return (
    <As className={cx("panel", className)} {...rest}>
      {ticks && <span aria-hidden className="ticks pointer-events-none absolute -inset-[5px]" />}
      {children}
    </As>
  );
}

export function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cx("t-label", className)}>{children}</p>;
}

/* --------------------------------------------- meters --------------------------------------------- */

/** Segmented meter: discrete cells read better than a smooth bar for progress in this system. */
export function Meter({ value, cells = 20, tone = "teal", className, label }: { value: number; cells?: number; tone?: "teal" | "amber" | "rust" | "ink"; className?: string; label?: string }) {
  const on = Math.round(Math.max(0, Math.min(1, value)) * cells);
  const color = { teal: "bg-teal", amber: "bg-amber", rust: "bg-rust", ink: "bg-ink" }[tone];
  return (
    <div className={cx("flex h-2 gap-[2px]", className)} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)} aria-label={label}>
      {Array.from({ length: cells }, (_, i) => (
        <span key={i} className={cx("h-full flex-1 transition-colors duration-500", i < on ? color : "bg-line")} style={{ transitionDelay: `${i * 18}ms` }} />
      ))}
    </div>
  );
}

export function Stat({ label, value, unit, note, className }: { label: string; value: React.ReactNode; unit?: string; note?: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <Label>{label}</Label>
      <p className="mt-2 flex items-baseline gap-1.5">
        <span className="t-num text-[34px] leading-none text-ink">{value}</span>
        {unit && <span className="t-label">{unit}</span>}
      </p>
      {note && <p className="mt-2 text-[13px] text-ink-3">{note}</p>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cx("skeleton", className)} />;
}

export function PageSkeleton() {
  return (
    <div className="space-y-6 pt-10" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-3 w-40" />
      <Skeleton className="h-16 w-3/4 max-w-xl" />
      <Skeleton className="h-4 w-1/2 max-w-md" />
      <div className="grid gap-4 pt-6 md:grid-cols-[2fr_1fr]">
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
      </div>
    </div>
  );
}

export function Empty({ title, children, action }: { title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="hatch relative flex flex-col items-start gap-3 border border-line p-8">
      <Glyph name="signal" size={22} className="text-ink-3" />
      <p className="t-display text-[28px]">{title}</p>
      {children && <div className="max-w-md text-[15px] text-ink-3">{children}</div>}
      {action}
    </div>
  );
}

export const DIFF_LABEL = { 1: "Bearing", 2: "Traverse", 3: "Summit" } as const;

export function DiffMark({ d }: { d: 1 | 2 | 3 }) {
  return (
    <span className="inline-flex items-center gap-1.5" title={`Difficulty ${d} of 3`}>
      <span className="flex gap-[2px]">
        {[1, 2, 3].map((i) => (
          <span key={i} className={cx("h-2.5 w-[3px]", i <= d ? "bg-ink-2" : "bg-line-2")} />
        ))}
      </span>
      <span className="t-label">{DIFF_LABEL[d]}</span>
    </span>
  );
}
