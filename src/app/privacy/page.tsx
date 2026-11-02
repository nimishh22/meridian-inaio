import type { Metadata } from "next";
import { Legal } from "@/components/legal";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function Privacy() {
  return (
    <Legal title="Privacy Policy" updated="2 November 2026">
      <p>This policy explains what Meridian stores, where it is stored, and the choices you have. Meridian is built to work fully without an account and collects as little as possible.</p>
      <h2>What we store</h2>
      <ul>
        <li><strong>Learning progress:</strong> lessons completed, answers you submit (question id, whether correct, time taken), revision schedule, mock exam results, missions, XP, streaks and insignia.</li>
        <li><strong>Things you create:</strong> notes, formula cards, bookmarks and calendar entries.</li>
        <li><strong>Profile settings:</strong> call sign, avatar choices, exam date, daily study minutes, theme and motion preferences.</li>
        <li><strong>Account details (only if you sign up):</strong> your email address and a securely hashed password, managed by the authentication provider.</li>
      </ul>
      <p>We do not collect your name, school, location, contacts or device identifiers, and Meridian contains no advertising or third-party analytics trackers.</p>
      <h2>Where it is stored</h2>
      <ul>
        <li><strong>Guest mode:</strong> everything stays in your browser&apos;s IndexedDB storage on this device. It never leaves the device unless you export it.</li>
        <li><strong>Signed in:</strong> a copy of your progress is stored in a Supabase PostgreSQL database configured by the deployment operator. Row Level Security rules allow only your authenticated account to read or write your record.</li>
      </ul>
      <h2>Authentication</h2>
      <p>Accounts use Supabase Auth (email and password, or an emailed sign-in link). Session tokens are kept in your browser to keep you signed in.</p>
      <h2>Leaderboard (opt-in)</h2>
      <p>If you switch on &quot;Show my call sign&quot; in Crew, your call sign, level, total XP and weekly XP are published to other signed-in users. Nothing else is shared. Switching it off removes the entry.</p>
      <h2>AI companion</h2>
      <p>When the deployment has an AI key configured and you send a message to the companion, your message, the current lesson or question context and the last few messages of that conversation are sent to Anthropic&apos;s API to generate a reply. They are not linked to your account or email by Meridian. Without a key, the companion answers locally from the lesson library and nothing is sent.</p>
      <h2>Third parties</h2>
      <ul>
        <li>Supabase (authentication and database), only when you sign in.</li>
        <li>Anthropic (AI companion), only when you use the companion on a deployment where it is enabled.</li>
        <li>The hosting provider (for example Vercel) processes standard request logs such as IP addresses to deliver the site.</li>
        <li>Google Fonts are self-hosted at build time, so font requests do not go to Google.</li>
      </ul>
      <h2>Your rights and choices</h2>
      <ul>
        <li><strong>Access and portability:</strong> Operator, Your data, Export JSON downloads everything we hold about your progress.</li>
        <li><strong>Correction:</strong> edit your call sign, settings, notes and calendar at any time.</li>
        <li><strong>Deletion:</strong> Operator, Your data, Delete all erases local progress and, if signed in, your cloud record and leaderboard entry. To delete the account itself, contact the deployment operator, who can remove it from Supabase.</li>
        <li>You can use Meridian indefinitely in guest mode without providing any personal data.</li>
      </ul>
      <h2>Children</h2>
      <p>INAIO participants are school students. Students under 18 should involve a parent, guardian or teacher before creating an account. Guest mode requires no personal information.</p>
      <h2>Retention</h2>
      <p>Cloud records are kept until you delete them or the operator shuts the deployment down. Local data stays until you delete it or clear your browser storage.</p>
      <h2>Changes</h2>
      <p>We will update the date above when this policy changes.</p>
    </Legal>
  );
}
