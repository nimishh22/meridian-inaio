import type { AvatarConfig } from "@/lib/types";

export const AVATAR_PARTS = {
  frame: [
    { id: "round", label: "Round", unlock: null },
    { id: "hex", label: "Hex", unlock: "frame-hex" },
    { id: "spire", label: "Spire", unlock: "frame-spire" },
  ],
  visor: [
    { id: "band", label: "Band", unlock: null },
    { id: "slit", label: "Slit", unlock: "visor-slit" },
    { id: "array", label: "Array", unlock: "visor-array" },
  ],
  hue: [
    { id: "teal", label: "Survey teal", unlock: null },
    { id: "ink", label: "Ink", unlock: null },
    { id: "amber", label: "Signal amber", unlock: "hue-amber" },
    { id: "silver", label: "Silver", unlock: "hue-silver" },
  ],
  mark: [
    { id: "none", label: "None", unlock: null },
    { id: "chevron", label: "Chevron", unlock: null },
    { id: "orbit", label: "Orbit", unlock: "mark-orbit" },
  ],
} as const;

const HUE: Record<string, string> = { teal: "var(--teal)", ink: "var(--ink)", amber: "var(--amber)", silver: "var(--silver)" };

/** Operator avatar: a helmeted survey operator built from geometric parts. */
export function Avatar({ config, size = 44, level }: { config: AvatarConfig; size?: number; level?: number }) {
  const c = HUE[config.hue] ?? HUE.teal;
  const helmet =
    config.frame === "hex"
      ? "M32 8l18 10v20L32 50 14 38V18z"
      : config.frame === "spire"
        ? "M32 4l16 16v18c0 8-7 12-16 12s-16-4-16-12V20z"
        : "M32 8c11 0 18 8 18 19v9c0 9-8 14-18 14s-18-5-18-14v-9C14 16 21 8 32 8z";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Operator avatar" fill="none">
      <rect x="0.5" y="0.5" width="63" height="63" stroke="var(--line-2)" />
      <path d="M10 64c2-9 11-13 22-13s20 4 22 13" stroke="var(--ink-3)" strokeWidth="1.4" />
      <path d={helmet} stroke="var(--ink)" strokeWidth="1.4" fill="var(--bg-2)" />
      {config.visor === "slit" && <path d="M19 28h26" stroke={c} strokeWidth="3" />}
      {config.visor === "array" && (
        <g fill={c}>
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={19 + i * 5.4} y={25} width="3.4" height="6" />
          ))}
        </g>
      )}
      {config.visor === "band" && <rect x="18" y="23" width="28" height="10" fill={c} opacity="0.85" />}
      {config.mark === "chevron" && <path d="M27 40l5 4 5-4" stroke={c} strokeWidth="1.4" />}
      {config.mark === "orbit" && (
        <g stroke={c} strokeWidth="1.2">
          <ellipse cx="32" cy="42" rx="7" ry="2.6" />
          <circle cx="39" cy="42" r="1.2" fill={c} />
        </g>
      )}
      {level !== undefined && (
        <text x="58" y="60" textAnchor="end" fontFamily="var(--font-mono)" fontSize="9" fill="var(--ink-2)">
          {level}
        </text>
      )}
    </svg>
  );
}
