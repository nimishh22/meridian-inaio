import type { Metadata } from "next";
import Link from "next/link";
import { Legal } from "@/components/legal";
import { PASS_VALID_UNTIL, PLANS } from "@/lib/plans";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of Service", alternates: { canonical: "/terms" } };

const passEnd = new Date(PASS_VALID_UNTIL).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

export default function Terms() {
  return (
    <Legal title="Terms of Service" updated="3 November 2026">
      <p>
        These terms govern your use of Meridian (the &quot;Service&quot;), an online study tool for the Indian National AI Olympiad (INAIO) Stage 1, operated by {SITE.operator} from {SITE.location} (&quot;we&quot;, &quot;us&quot;). By creating an account,
        purchasing a plan or using the Service, you agree to these terms. {SITE.disclaimer}
      </p>

      <h2>1. Eligibility and accounts</h2>
      <ul>
        <li>The Service is intended for school students and their parents or teachers. If you are under 18, you may use the Service and make purchases only with the consent and supervision of a parent or legal guardian, who accepts these terms on your behalf.</li>
        <li>You can use the free plan without an account (guest mode). Paid plans require an account with a valid email address.</li>
        <li>You are responsible for keeping your password confidential and for activity on your account. Tell us promptly at {SITE.contactEmail} if you suspect unauthorised use.</li>
      </ul>

      <h2>2. Plans and prices</h2>
      <ul>
        <li>
          We offer a free plan ({PLANS.free.name}) and paid plans: {PLANS.pro.name} (Pro) and {PLANS.elite.name} (Elite). Current prices and features are listed on the <Link href="/pricing">Pricing</Link> page. Prices are in Indian Rupees and include applicable taxes
          unless stated otherwise.
        </li>
        <li>Paid plans are available as a monthly subscription or as a one-time Stage 1 Pass. The Stage 1 Pass gives access to the purchased plan until {passEnd} and does not renew.</li>
        <li>We may change prices for future billing periods. We will tell you by email at least 7 days before a price change applies to an existing subscription; you may cancel before it takes effect.</li>
      </ul>

      <h2>3. Payments, subscriptions and auto-renewal</h2>
      <ul>
        <li>Payments are processed by Razorpay Software Private Limited. We do not see or store your full card, UPI or bank details.</li>
        <li>
          <strong>Monthly subscriptions renew automatically</strong> at the end of each monthly period and are charged to the payment method you authorised (for example a card or UPI AutoPay mandate) until you cancel. You will be able to see your renewal date in
          your account settings.
        </li>
        <li>If a renewal payment fails, Razorpay may retry it. If it still fails, your account returns to the free plan; your study progress is kept.</li>
      </ul>

      <h2>4. Cancellation and refunds</h2>
      <ul>
        <li>You can cancel a subscription at any time from your account settings. Cancellation stops future renewals; you keep paid access until the end of the period you have already paid for.</li>
        <li>
          Refunds are governed by our <Link href="/refund">Cancellation and Refund Policy</Link>. In summary, you may request a full refund within 7 days of a payment if you have not used the AI companion during that period.
        </li>
      </ul>

      <h2>5. Educational content</h2>
      <ul>
        <li>Lessons and practice questions are original material written for the Service. They are not past INAIO questions and are not predictions of exam content.</li>
        <li>The syllabus structure follows the official Stage 1 syllabus published on inaio.in. Official exam facts are limited to what INAIO has published; always confirm details at inaio.in.</li>
        <li>Mock examinations use their own practice scoring and do not reproduce official marking.</li>
        <li>We work to keep content accurate, but errors are possible, and we do not guarantee any exam result or selection.</li>
      </ul>

      <h2>6. AI companion disclaimer</h2>
      <p>
        Paid plans include an AI companion that generates explanations using a third-party AI model (Anthropic). <strong>AI answers can be incomplete or wrong.</strong> They are a study aid, not an authority: check important points against the lessons and official
        sources. Daily message limits apply per plan. Do not use the companion, or any AI tool, during the INAIO examination, which INAIO prohibits.
      </p>

      <h2>7. Acceptable use</h2>
      <ul>
        <li>Use the Service only for your own study. Do not share accounts, resell access, or copy, scrape or redistribute the content.</li>
        <li>Do not attempt to bypass plan limits, probe or disrupt the Service, or access other users&apos; data.</li>
        <li>We may suspend or close accounts that breach these terms. If we close a paid account without cause, we will refund the unused portion of the current period.</li>
      </ul>

      <h2>8. Gamification</h2>
      <p>XP, levels, streaks, missions, insignia and leaderboard positions have no monetary value, cannot be bought or exchanged, and may be corrected if earned through bugs or abuse.</p>

      <h2>9. Account deletion</h2>
      <p>
        You can delete your study progress at any time from your account settings. To delete your account entirely, email {SITE.contactEmail} from the address on the account; we will delete it within 30 days, except for payment records we must keep by law. Deleting
        an account does not cancel a subscription automatically: cancel it first.
      </p>

      <h2>10. Intellectual property</h2>
      <p>The Service, its lessons, questions, illustrations and software belong to us or our licensors. Links to official INAIO documents are provided for convenience; those documents belong to their publishers.</p>

      <h2>11. Liability</h2>
      <p>
        The Service is provided &quot;as is&quot;. To the extent permitted by law, we are not liable for indirect or consequential losses, and our total liability for any claim is limited to the amount you paid us in the 3 months before the claim. Nothing in these
        terms limits rights you have under the Consumer Protection Act, 2019 that cannot be excluded.
      </p>

      <h2>12. Governing law and jurisdiction</h2>
      <p>These terms are governed by the laws of India. Subject to applicable consumer-protection law, the courts at Pune, Maharashtra have exclusive jurisdiction over any dispute arising from them.</p>

      <h2>13. Changes</h2>
      <p>We may update these terms. We will change the date above and, for material changes, notify account holders by email. Continued use after a change means you accept the updated terms.</p>

      <h2>14. Contact</h2>
      <p>
        {SITE.operator}, {SITE.location}. Email: <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>. See also <Link href="/contact">Contact</Link>.
      </p>
    </Legal>
  );
}
