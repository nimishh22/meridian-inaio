"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import { COMPARISON, PASS_VALID_UNTIL, PLANS, type Billing, type Tier } from "@/lib/plans";
import { EXAM_FACTS } from "@/content/syllabus";
import { daysBetween, dayKey } from "@/lib/engine/util";
import { Glyph } from "../glyphs";
import { cx, Label, PageHead } from "../ui";
import { PlanAction } from "../billing/plan-action";

const passEnd = new Date(PASS_VALID_UNTIL).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

const FAQ = [
  {
    q: "Can I cancel anytime?",
    a: "Yes. Cancel a monthly plan from your settings in one click. You keep access until the end of the month you paid for, then drop to the free plan. Your progress stays.",
  },
  {
    q: "Do you offer refunds?",
    a: "Yes. Ask within 7 days of any payment and, if you have not used the AI companion since, we refund it in full. Refunds reach you in 5 to 7 working days.",
  },
  { q: "Can I pay with UPI?", a: "Yes. Checkout is handled by Razorpay and accepts UPI, cards, net banking and wallets. Monthly plans can use UPI AutoPay or a card mandate." },
  {
    q: "What happens after the exam?",
    a: `The Stage 1 Pass is valid until ${passEnd}, the day after Stage 1, and never renews. Monthly plans keep running until you cancel, so cancel after the exam if you no longer need them.`,
  },
  { q: "Monthly or Stage 1 Pass?", a: "If you are preparing for the 13 December paper, the Pass costs less than two months and has nothing to remember to cancel. Monthly suits shorter bursts." },
  { q: "Is the free plan really enough to start?", a: "Every lesson, instrument, knowledge check and spaced revision is free, forever. Paid plans add volume (unlimited drills and mocks), targeting, sync and AI help." },
];

export function PricingView() {
  const [billing, setBilling] = useState<Billing>("pass");
  const days = daysBetween(dayKey(), EXAM_FACTS.stage1Date);
  const tiers: Tier[] = ["free", "pro", "elite"];

  return (
    <div>
      <PageHead index="₹" kicker="Pricing · Plans" title={<>Pick your <em>clearance.</em></>}>
        The full syllabus is free. Paid plans add unlimited practice, every mock, Targeted Practice and AI help, priced for students. {days > 0 ? `${days} days to Stage 1.` : ""}
      </PageHead>

      <div className="mb-8 flex flex-wrap items-center gap-4">
        <div role="radiogroup" aria-label="Billing" className="inline-flex border border-line-2 p-1">
          {(
            [
              ["pass", "Stage 1 Pass", "one-time"],
              ["monthly", "Monthly", "cancel anytime"],
            ] as const
          ).map(([id, label, note]) => (
            <button key={id} role="radio" aria-checked={billing === id} onClick={() => setBilling(id)} className={cx("relative min-h-[44px] px-4 py-2 text-left transition-colors", billing === id ? "text-amber-ink" : "text-ink-2 hover:text-ink")} data-testid={`billing-${id}`}>
              {billing === id && <motion.span layoutId="billing-pill" className="absolute inset-0 bg-amber" transition={{ type: "spring", stiffness: 400, damping: 36 }} />}
              <span className="relative block font-mono text-[11px] uppercase tracking-[0.12em]">{label}</span>
              <span className={cx("relative block text-[11px]", billing === id ? "text-amber-ink/80" : "text-ink-4")}>{note}</span>
            </button>
          ))}
        </div>
        <p className="t-label">{billing === "pass" ? `Valid until ${passEnd}. No renewal.` : "Renews monthly. Cancel anytime from settings."}</p>
      </div>

      {/* plates */}
      <div className="grid gap-px border border-line bg-line lg:grid-cols-[1fr_1.15fr_1fr]">
        {tiers.map((t) => {
          const p = PLANS[t];
          const price = t === "free" ? 0 : billing === "pass" ? p.pass! : p.monthly;
          return (
            <section key={t} className={cx("relative flex flex-col bg-bg-1 p-6 md:p-8", p.highlight && "bg-bg-2")} aria-label={`${p.name} plan`} data-testid={`plan-${t}`}>
              {p.highlight && (
                <span className="absolute right-0 top-0 bg-amber px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-amber-ink">Most popular</span>
              )}
              <p className="t-label">
                {p.rank} · {t === "free" ? "forever" : billing === "pass" ? "Stage 1 Pass" : "monthly"}
              </p>
              <h2 className="t-display mt-3 text-[48px] leading-none">{p.name}</h2>
              <p className="mt-3 min-h-[48px] text-[15px] text-ink-2">{p.tagline}</p>
              <p className="mt-6 flex items-baseline gap-2">
                <span className="t-num text-[56px] leading-none text-ink" data-testid={`price-${t}`}>
                  ₹{price}
                </span>
                <span className="t-label">{t === "free" ? "" : billing === "pass" ? "once" : "/ month"}</span>
              </p>
              {t !== "free" && billing === "pass" && <p className="t-label mt-2 !text-teal">Less than 2 months of monthly</p>}
              {t !== "free" && billing === "monthly" && <p className="t-label mt-2">≈ ₹{Math.round(p.monthly / 30)} a day</p>}
              <ul className="mt-6 space-y-2.5 text-[14.5px] text-ink-2">
                {highlights(t).map((h) => (
                  <li key={h} className="flex gap-3">
                    <span className="mt-[10px] h-px w-3 shrink-0 bg-amber" />
                    {h}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-8">
                <PlanAction tier={t} billing={billing} />
              </div>
            </section>
          );
        })}
      </div>

      {/* comparison */}
      <section className="mt-16">
        <h2 className="t-display text-[40px]">Instrument comparison</h2>
        <div className="scroll-x mt-6">
          <table className="w-full min-w-[640px] border-collapse text-[14px]">
            <thead>
              <tr>
                <th className="t-label border-b border-line-2 py-3 pr-4 text-left font-normal">Feature</th>
                {tiers.map((t) => (
                  <th key={t} scope="col" className={cx("t-label border-b border-line-2 px-3 py-3 text-left font-normal", PLANS[t].highlight && "!text-amber")}>
                    {PLANS[t].name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map((row) => (
                <tr key={row.label} className="border-b border-line">
                  <th scope="row" className="py-3 pr-4 text-left font-normal text-ink">
                    {row.label}
                  </th>
                  {tiers.map((t) => (
                    <td key={t} className="px-3 py-3 text-ink-2">
                      <Cell v={row[t]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <h2 className="t-display text-[40px]">Questions</h2>
          <p className="mt-3 text-[15px] text-ink-3">
            Anything else? <Link href="/contact" className="underline">Contact us</Link>. Full details in the <Link href="/refund" className="underline">refund policy</Link> and <Link href="/terms" className="underline">terms</Link>.
          </p>
        </div>
        <div className="divide-y divide-line border-y border-line">
          {FAQ.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-[16px] text-ink">
                {f.q}
                <Glyph name="plus" size={16} className="shrink-0 text-ink-3 transition-transform group-open:rotate-45" />
              </summary>
              <p className="mt-2 max-w-2xl text-[15px] text-ink-2">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      <Label className="mt-12">Prices in INR, inclusive of applicable taxes. Payments by Razorpay.</Label>
    </div>
  );
}

function highlights(t: Tier) {
  if (t === "free") return ["All 32 lessons and instruments", "Knowledge checks and spaced Recall", "25 drill questions a day", "One short mock exam", "Offline companion answers"];
  if (t === "pro") return ["Everything in Cadet", "Unlimited drills, every mode and timer", "Unlimited full and short mocks", "Targeted Practice and auto study plan", "Archive, Trials and cloud sync", "AI companion, 15 messages a day"];
  return ["Everything in Navigator", "AI companion, 60 messages a day", "AI debrief after every mock", "Gauntlet and Speed-round trials", "Crew leaderboard with badge", "Priority email support"];
}

function Cell({ v }: { v: boolean | string }) {
  if (v === true)
    return (
      <>
        <Glyph name="check" size={16} className="text-teal" />
        <span className="sr-only">Included</span>
      </>
    );
  if (v === false)
    return (
      <>
        <span aria-hidden className="text-ink-4">·</span>
        <span className="sr-only">Not included</span>
      </>
    );
  return <span>{v}</span>;
}
