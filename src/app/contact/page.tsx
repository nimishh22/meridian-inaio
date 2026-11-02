import type { Metadata } from "next";
import Link from "next/link";
import { Label, PageHead, Panel } from "@/components/ui";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };

export default function Contact() {
  return (
    <div className="mx-auto max-w-5xl">
      <PageHead index="CT" kicker="Contact" title={<>Contact.</>}>
        Questions about your account, a payment, a refund or the content? Write to us. We usually reply within 2 working days; Elite members get priority.
      </PageHead>
      <div className="grid gap-6 md:grid-cols-2">
        <Panel className="p-6" ticks>
          <Label>Email</Label>
          <a href={`mailto:${SITE.contactEmail}`} className="t-display mt-2 block break-all text-[30px] underline decoration-line-2 underline-offset-8 hover:decoration-amber">
            {SITE.contactEmail}
          </a>
          <p className="mt-4 text-[14px] text-ink-3">For billing, write from the email on your account and include your Razorpay payment ID if you have it.</p>
        </Panel>
        <Panel className="p-6">
          <Label>Operator</Label>
          <p className="mt-2 text-[17px]">{SITE.operator}</p>
          <p className="mt-1 text-[15px] text-ink-2">{SITE.location}</p>
          <Label className="mt-6">Policies</Label>
          <ul className="mt-2 space-y-1 text-[15px]">
            {[
              ["/pricing", "Pricing"],
              ["/terms", "Terms of Service"],
              ["/privacy", "Privacy Policy"],
              ["/refund", "Cancellation and Refunds"],
            ].map(([h, l]) => (
              <li key={h}>
                <Link href={h} className="underline decoration-line-2 underline-offset-4 hover:text-ink">
                  {l}
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <p className="t-label mt-8">{SITE.disclaimer}</p>
    </div>
  );
}
