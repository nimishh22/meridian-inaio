import type { Metadata } from "next";
import Link from "next/link";
import { Legal } from "@/components/legal";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <Legal title="Privacy Policy" updated="3 November 2026">
      <p>
        This policy explains what Meridian collects, why, who processes it, and the choices you have. Meridian is operated by {SITE.operator} from {SITE.location}. We collect as little as possible: the free plan works fully without an account.
      </p>

      <h2>Data we collect</h2>
      <ul>
        <li><strong>Learning progress:</strong> lessons completed, answers you submit (question id, whether correct, time taken), revision schedule, mock exam results, missions, XP, streaks and insignia.</li>
        <li><strong>Things you create:</strong> notes, formula cards, bookmarks and calendar entries.</li>
        <li><strong>Profile settings:</strong> call sign, avatar choices, exam date, daily study minutes, theme and motion preferences.</li>
        <li><strong>Account details (if you sign up):</strong> your email address and a securely hashed password.</li>
        <li><strong>Subscription details (if you pay):</strong> your plan, its status and renewal or expiry date, and Razorpay payment and subscription IDs. We never receive your full card, UPI or bank details.</li>
        <li><strong>AI usage:</strong> a daily count of AI companion messages per account, used to apply plan limits.</li>
        <li><strong>Technical data:</strong> standard request logs kept by our hosting provider, and anonymous, cookie-free page-view and performance metrics (Vercel Analytics and Speed Insights).</li>
      </ul>
      <p>We do not collect your name, school, phone number, location, contacts or advertising identifiers, and we do not sell personal data.</p>

      <h2>Where it is stored</h2>
      <ul>
        <li><strong>Guest mode:</strong> everything stays in your browser&apos;s IndexedDB storage on this device until you export or delete it.</li>
        <li><strong>Signed in:</strong> a copy of your progress and your plan record are stored in a Supabase PostgreSQL database. Row Level Security allows only your account to read your records; plan records are written only by our server.</li>
      </ul>

      <h2>Processors we use</h2>
      <ul>
        <li><strong>Supabase</strong>: authentication and database.</li>
        <li><strong>Razorpay</strong>: payment processing for paid plans. Razorpay handles your payment details under its own privacy policy.</li>
        <li><strong>Anthropic</strong>: AI companion. When a paid user sends a message, that message, the relevant lesson or question context and the last few messages of the conversation are sent to Anthropic&apos;s API to generate a reply. We do not send your email or name with it.</li>
        <li><strong>Vercel</strong>: hosting, request logs, privacy-friendly analytics.</li>
      </ul>

      <h2>Why we use it</h2>
      <p>To provide the Service and sync it across your devices, apply your plan and limits, process payments and refunds, keep the Service secure, answer support requests, and understand aggregate usage so we can improve it.</p>

      <h2>Leaderboard (opt-in)</h2>
      <p>If you switch on &quot;Show my call sign&quot; in Crew, your call sign, level, total XP and weekly XP are visible to other signed-in users. Nothing else is shared. Switching it off removes the entry.</p>

      <h2>Your rights and choices</h2>
      <ul>
        <li><strong>Access and portability:</strong> export everything we hold about your progress as JSON from your account settings.</li>
        <li><strong>Correction:</strong> edit your call sign, settings, notes and calendar at any time.</li>
        <li><strong>Deletion on request:</strong> delete your progress yourself from your settings, or email {SITE.contactEmail} from your account address to delete your whole account. We act within 30 days. We keep payment records only as long as Indian tax and accounting law requires.</li>
        <li><strong>Withdraw consent:</strong> stop using the AI companion or leaderboard at any time; use guest mode to share no personal data at all.</li>
      </ul>

      <h2>Children</h2>
      <p>INAIO participants are school students. Users under 18 should create an account or buy a plan only with a parent or guardian&apos;s consent. Guest mode requires no personal information.</p>

      <h2>Security and retention</h2>
      <p>Data is encrypted in transit. Account data is kept until you delete it or the account is closed. Local data stays until you delete it or clear your browser storage.</p>

      <h2>Contact and grievances</h2>
      <p>
        Questions or requests: <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>. See <Link href="/contact">Contact</Link>. We update the date above when this policy changes.
      </p>
    </Legal>
  );
}
