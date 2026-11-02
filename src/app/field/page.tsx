import type { Metadata } from "next";
import { FieldView } from "@/components/pages/field";

export const metadata: Metadata = { title: "Field", description: "All 32 INAIO Stage 1 syllabus stations as an interactive map.", alternates: { canonical: "/field" } };
export default function Page() {
  return <FieldView />;
}
