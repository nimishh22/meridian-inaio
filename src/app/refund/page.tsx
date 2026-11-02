import type { Metadata } from "next";
import Link from "next/link";
import { Legal } from "@/components/legal";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Cancellation and Refund Policy", alternates: { canonical: "/refund" } };

export default function Refund() {
  return (
    <Legal title="Cancellation and Refunds" updated="3 November 2026">
      <p>This policy applies to all paid Meridian plans: monthly subscriptions and the one-time Stage 1 Pass.</p>

      <h2>Cancel anytime</h2>
      <ul>
        <li>You can cancel a monthly subscription at any time from your account settings, with no fee and no questions asked.</li>
        <li>Cancelling stops all future renewals. You keep paid access until the end of the billing period you have already paid for; after that your account moves to the free plan and your study progress is kept.</li>
        <li>The Stage 1 Pass is a one-time payment and never renews, so there is nothing to cancel.</li>
      </ul>

      <h2>Refunds</h2>
      <ul>
        <li>
          <strong>7-day refund:</strong> you can request a full refund of any payment (first payment, renewal or Stage 1 Pass) within 7 days of being charged, <strong>provided you have not used the AI companion</strong> since that payment.
        </li>
        <li>
          After 7 days, or once the AI companion has been used in that period, payments are not refundable, except where required by law or where a charge was made in error (for example a duplicate charge, or a renewal after you had cancelled), which we always
          refund.
        </li>
        <li>When a refund is issued, paid access for that payment ends.</li>
      </ul>

      <h2>How to request a refund</h2>
      <p>
        Email <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a> from the email address on your account with the subject &quot;Refund&quot;, and include the payment date or Razorpay payment ID. We reply within 2 working days.
      </p>

      <h2>Processing time</h2>
      <p>
        Approved refunds are issued to the original payment method through Razorpay and are processed within <strong>5 to 7 working days</strong>. Your bank or UPI app may take a few more days to show the credit.
      </p>

      <h2>Contact</h2>
      <p>
        Email <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>. See <Link href="/contact">Contact</Link> and our <Link href="/terms">Terms of Service</Link>.
      </p>
    </Legal>
  );
}
