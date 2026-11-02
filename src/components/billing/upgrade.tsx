"use client";

import Link from "next/link";
import { FEATURE_TIER, PLANS, type Feature, type Tier } from "@/lib/plans";
import { Glyph } from "../glyphs";
import { cx } from "../ui";

/**
 * The single upgrade surface used by every gate. Names the tier, shows both prices and links to
 * /pricing. Never a broken page: the free experience around it keeps working.
 */
export function UpgradeCard({ feature, need, title, children, compact, className }: { feature?: Feature; need?: Tier; title: string; children?: React.ReactNode; compact?: boolean; className?: string }) {
  const tier = need ?? (feature ? FEATURE_TIER[feature] : "pro");
  const p = PLANS[tier];
  return (
    <div className={cx("panel relative overflow-hidden border-line-2", compact ? "p-4" : "p-6 md:p-7", className)} data-testid="upgrade-card" role="region" aria-label={`Upgrade to ${p.name}`}>
      <span aria-hidden className="hatch absolute inset-y-0 right-0 w-1/3 opacity-40" />
      <div className="relative flex flex-wrap items-start gap-4">
        <Glyph name="lock" size={compact ? 18 : 22} className="mt-1 shrink-0 text-amber" />
        <div className="min-w-0 flex-1">
          <p className="t-label !text-amber">
            {p.name} · {p.rank}
          </p>
          <p className={cx("t-display mt-1", compact ? "text-[22px]" : "text-[30px]")}>{title}</p>
          {children && <div className="mt-2 max-w-xl text-[14.5px] text-ink-2">{children}</div>}
          <p className="t-num mt-3 text-[13px] text-ink-3">
            ₹{p.pass} Stage 1 Pass · or ₹{p.monthly}/month
          </p>
        </div>
        <Link href={`/pricing?plan=${tier}`} className="btn btn-primary min-h-[44px]" data-testid="upgrade-cta">
          See {p.name} <Glyph name="next" size={14} />
        </Link>
      </div>
    </div>
  );
}
