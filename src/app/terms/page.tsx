import type { Metadata } from "next";
import { Legal } from "@/components/legal";

export const metadata: Metadata = { title: "Terms of Service" };

export default function Terms() {
  return (
    <Legal title="Terms of Service" updated="2 November 2026">
      <p>These terms govern your use of Meridian, an independent study tool for the Indian National AI Olympiad (INAIO) Stage 1. &quot;We&quot; means the people who operate the deployment you are using. Meridian is not operated by, affiliated with, or endorsed by INAIO, ACM India or ACM IKDD.</p>
      <h2>1. Using Meridian</h2>
      <ul>
        <li>You may use Meridian for personal, non-commercial study.</li>
        <li>If you are under 18, use Meridian with the knowledge of a parent, guardian or teacher, particularly before creating an account.</li>
        <li>Do not attempt to disrupt the service, access other users&apos; data, overload the AI companion, or scrape content in bulk.</li>
      </ul>
      <h2>2. Accounts and guest mode</h2>
      <p>Guest mode stores your progress only in your browser. An optional account (where the deployment enables it) syncs that progress to a database. You are responsible for keeping your password secret. You can delete your progress at any time from Operator, Your data.</p>
      <h2>3. Educational content</h2>
      <ul>
        <li>Lessons and practice questions are original material written for this platform. They are not past INAIO questions and are not predictions of exam content.</li>
        <li>The syllabus structure follows the official Stage 1 syllabus published on inaio.in. Official exam facts are limited to what INAIO has published; always confirm details at inaio.in.</li>
        <li>Mock examinations use their own practice scoring. They do not reproduce official marking, which has not been published.</li>
        <li>We work to keep content accurate, but errors are possible. Meridian does not guarantee any exam result.</li>
      </ul>
      <h2>4. The AI companion</h2>
      <p>Where enabled, the companion sends your question and relevant lesson context to a third-party AI model provider to generate an explanation. AI output can be wrong. Treat it as a study aid, verify important claims against lessons, and do not use it during any exam, which INAIO prohibits.</p>
      <h2>5. Gamification</h2>
      <p>XP, levels, streaks, missions and insignia have no monetary value, cannot be purchased, and may be adjusted if they were earned through bugs or abuse. No learning content is locked behind them.</p>
      <h2>6. Intellectual property</h2>
      <p>Meridian&apos;s original lessons, questions, illustrations and code belong to their authors under the licence in the project repository. Links to official INAIO documents are provided for convenience; those documents belong to their publishers.</p>
      <h2>7. Availability and changes</h2>
      <p>The service is provided as is, without warranties. It may change, pause or stop. We may update these terms and will change the date above when we do. Continued use after a change means you accept the updated terms.</p>
      <h2>8. Contact</h2>
      <p>Questions about a specific deployment should go to its operator. For the open-source project, use the issue tracker of the repository it was deployed from.</p>
    </Legal>
  );
}
