import type { SVGProps } from "react";

/**
 * Meridian glyph set. Drawn on a 24-unit grid with 1.25 stroke, square caps and survey-instrument
 * geometry (ticks, arcs, crosshairs). No third-party icon library.
 */
const P: Record<string, React.ReactNode> = {
  bridge: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
      <circle cx="12" cy="12" r="1.5" />
    </>
  ),
  field: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" strokeDasharray="1.5 2" />
      <path d="M12 3v18" />
      <circle cx="16" cy="8" r="1.2" fill="currentColor" />
      <circle cx="8" cy="15" r="1.2" fill="currentColor" />
    </>
  ),
  drill: (
    <>
      <path d="M4 20 20 4" />
      <path d="M14 4h6v6" />
      <path d="M4 14v6h6" />
      <path d="M9 9l2 2M13 13l2 2" />
    </>
  ),
  recall: (
    <>
      <path d="M5 12a7 7 0 1 0 2.1-5" />
      <path d="M4 3v5h5" />
      <path d="M12 8v4l3 2" />
    </>
  ),
  chamber: (
    <>
      <rect x="4" y="3" width="16" height="18" />
      <path d="M8 8h8M8 12h8M8 16h4" />
      <path d="M16 16l1.5 1.5L20 15" />
    </>
  ),
  log: (
    <>
      <path d="M3 20h18" />
      <path d="M6 16V11M10 16V7M14 16v-3M18 16V5" />
    </>
  ),
  archive: (
    <>
      <path d="M4 5h16v4H4zM5 9v11h14V9" />
      <path d="M10 13h4" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
      <path d="M8 14h2M14 14h2M8 17h2" />
    </>
  ),
  focus: (
    <>
      <path d="M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  trials: (
    <>
      <path d="M12 3l2.4 5 5.6.8-4 3.9 1 5.5L12 15.6 7 18.2l1-5.5-4-3.9 5.6-.8z" />
    </>
  ),
  crew: (
    <>
      <circle cx="8" cy="9" r="3" />
      <circle cx="16" cy="9" r="3" />
      <path d="M3 20c.5-3 2.6-5 5-5s4.5 2 5 5M11 20c.5-3 2.6-5 5-5s4.5 2 5 5" />
    </>
  ),
  operator: (
    <>
      <path d="M6 20v-2a6 6 0 0 1 12 0v2" />
      <path d="M7 9a5 5 0 0 1 10 0v1H7z" />
      <path d="M7 10h10" />
    </>
  ),
  companion: (
    <>
      <path d="M4 5h16v11H9l-5 4z" />
      <circle cx="9" cy="10.5" r="0.8" fill="currentColor" />
      <circle cx="12" cy="10.5" r="0.8" fill="currentColor" />
      <circle cx="15" cy="10.5" r="0.8" fill="currentColor" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="M15 15l5 5" />
    </>
  ),
  close: <path d="M5 5l14 14M19 5L5 19" />,
  next: <path d="M5 12h13M13 7l5 5-5 5" />,
  prev: <path d="M19 12H6M11 7l-5 5 5 5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="M4 12.5l5 5L20 6" />,
  cross: <path d="M6 6l12 12M18 6L6 18" />,
  flag: (
    <>
      <path d="M6 21V4" />
      <path d="M6 4h11l-2.5 4L17 12H6" />
    </>
  ),
  bookmark: <path d="M6 3h12v18l-6-4.5L6 21z" />,
  hint: (
    <>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z" />
    </>
  ),
  timer: (
    <>
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l2.5 2.5M9 2h6" />
    </>
  ),
  streak: (
    <>
      <path d="M3 17l4-4 3 3 5-6 3 3 3-3" />
      <path d="M3 21h18" />
    </>
  ),
  signal: (
    <>
      <path d="M12 20v-6" />
      <path d="M8.5 10.5a5 5 0 0 1 7 0M6 8a8.5 8.5 0 0 1 12 0" />
      <circle cx="12" cy="13" r="1.2" fill="currentColor" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" />
      <path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" />
    </>
  ),
  export: (
    <>
      <path d="M12 3v12M7 8l5-5 5 5" />
      <path d="M4 14v6h16v-6" />
    </>
  ),
  import: (
    <>
      <path d="M12 15V3M7 10l5 5 5-5" />
      <path d="M4 14v6h16v-6" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" />
    </>
  ),
  moon: <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />,
  menu: <path d="M4 7h16M4 12h16M4 17h10" />,
  link: (
    <>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </>
  ),
  trash: <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />,
  edit: <path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />,
  play: <path d="M7 4l12 8-12 8z" />,
  pause: <path d="M8 4v16M16 4v16" />,
  formula: (
    <>
      <path d="M17 5H8l5 7-5 7h9" />
    </>
  ),
  note: (
    <>
      <path d="M5 3h10l4 4v14H5z" />
      <path d="M15 3v4h4M8 12h8M8 16h5" />
    </>
  ),
};

export type GlyphName = keyof typeof P;

export function Glyph({ name, size = 18, className, ...rest }: { name: GlyphName | string; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
      {...rest}
    >
      {P[name] ?? P.bridge}
    </svg>
  );
}

/* ------------------------------------- achievement insignia ------------------------------------- */

/**
 * Each achievement gets an original insignia: an outer octagonal plate (shared) and an inner
 * figure specific to the achievement. Locked insignia render as hatched outlines.
 */
const INSIGNIA: Record<string, React.ReactNode> = {
  contact: (
    <>
      <circle cx="32" cy="32" r="6" />
      <path d="M32 14v8M32 42v8M14 32h8M42 32h8" />
    </>
  ),
  light: (
    <>
      <path d="M32 18v28M18 32h28M22 22l20 20M42 22 22 42" strokeDasharray="2 3" />
      <circle cx="32" cy="32" r="4" fill="currentColor" />
    </>
  ),
  pattern: (
    <>
      <path d="M18 40l7-7 7 7 7-7 7 7" />
      <path d="M18 30l7-7 7 7 7-7 7 7" opacity=".55" />
    </>
  ),
  protocol: (
    <>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <rect key={i} x={17 + i * 4.4} y={40 - i * 2.5} width="2.6" height={6 + i * 2.5} fill="currentColor" stroke="none" />
      ))}
    </>
  ),
  precision: (
    <>
      <circle cx="32" cy="32" r="12" />
      <circle cx="32" cy="32" r="6" />
      <path d="M32 16v6M32 42v6M16 32h6M42 32h6" />
      <circle cx="32" cy="32" r="1.6" fill="currentColor" />
    </>
  ),
  exam: (
    <>
      <rect x="22" y="17" width="20" height="30" />
      <path d="M26 24h12M26 30h12M26 36h6" />
      <path d="M34 39l3 3 6-7" />
    </>
  ),
  calibrated: (
    <>
      <path d="M18 40a14 14 0 0 1 28 0" />
      <path d="M32 40l8-10" />
      <path d="M20 40h4M40 40h4M32 26v3" />
    </>
  ),
  explorer: (
    <>
      <path d="M32 16l5 16-5 16-5-16z" />
      <circle cx="32" cy="32" r="2" fill="currentColor" />
    </>
  ),
  cartographer: (
    <>
      <circle cx="32" cy="32" r="14" />
      <path d="M18 32h28M32 18v28" />
      <path d="M22 22c6 4 14 4 20 0M22 42c6-4 14-4 20 0" />
    </>
  ),
  signal: (
    <>
      <path d="M22 36a14 14 0 0 1 20 0M18 31a20 20 0 0 1 28 0M26 41a8 8 0 0 1 12 0" />
      <circle cx="32" cy="46" r="1.8" fill="currentColor" />
    </>
  ),
  recovery: (
    <>
      <path d="M22 32a10 10 0 1 0 3-7" />
      <path d="M21 20v6h6" />
    </>
  ),
  focus: (
    <>
      <path d="M20 26v-6h6M44 26v-6h-6M20 38v6h6M44 38v6h-6" />
      <circle cx="32" cy="32" r="4" />
    </>
  ),
  velocity: (
    <>
      <path d="M16 28h14M20 34h18M24 40h10" />
      <path d="M38 22l10 12-10 12" />
    </>
  ),
  archive: (
    <>
      <path d="M20 20h24v8H20zM22 28v16h20V28" />
      <path d="M28 34h8" />
    </>
  ),
};

export function Insignia({ glyph, earned, size = 64 }: { glyph: string; earned: boolean; size?: number }) {
  const plate = "M22 6h20l16 16v20L42 58H22L6 42V22z";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={1.4} aria-hidden="true" className={earned ? "text-amber" : "text-ink-4"}>
      {!earned && (
        <defs>
          <pattern id="hatch-i" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 0v5" stroke="currentColor" strokeWidth="0.6" />
          </pattern>
        </defs>
      )}
      <path d={plate} fill={earned ? "none" : "url(#hatch-i)"} opacity={earned ? 1 : 0.35} />
      <path d="M24 10h16l14 14v16L40 54H24L10 40V24z" opacity={0.35} />
      <g opacity={earned ? 1 : 0.45}>{INSIGNIA[glyph]}</g>
    </svg>
  );
}
