/**
 * One-time setup: creates the two monthly Razorpay plans and prints their ids.
 * Usage: npm run razorpay:plans   (reads RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET from .env.local)
 * Then set RAZORPAY_PLAN_PRO_MONTHLY and RAZORPAY_PLAN_ELITE_MONTHLY in .env.local and Vercel.
 * Run once per mode (test keys create test plans; live keys create live plans).
 */
import Razorpay from "razorpay";
import { PLANS } from "../src/lib/plans";

const key_id = process.env.RAZORPAY_KEY_ID;
const key_secret = process.env.RAZORPAY_KEY_SECRET;
if (!key_id || !key_secret) {
  console.error("Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local first.");
  process.exit(1);
}
const rzp = new Razorpay({ key_id, key_secret });
const mode = key_id.startsWith("rzp_live_") ? "LIVE" : "TEST";

async function main() {
for (const tier of ["pro", "elite"] as const) {
  const p = PLANS[tier];
  const plan = await rzp.plans.create({
    period: "monthly",
    interval: 1,
    item: { name: `Meridian ${p.name} (${p.rank}) monthly`, amount: p.monthly * 100, currency: "INR", description: `Meridian ${p.name}: INAIO Stage 1 preparation` },
    notes: { tier },
  });
  console.log(`${mode} RAZORPAY_PLAN_${tier.toUpperCase()}_MONTHLY=${plan.id}`);
}
}

main().catch((e) => {
  console.error("Failed:", e?.error?.description ?? e?.message ?? e);
  process.exit(1);
});
