import type { Metadata } from "next";
import { AuditView } from "@/components/pages/audit";
import { requireAdminOrDev } from "@/lib/server/admin";
import { ALL_QUESTIONS } from "@/lib/server/bank";

export const metadata: Metadata = { title: "Content audit", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page() {
  await requireAdminOrDev();
  return <AuditView questions={ALL_QUESTIONS} />;
}
