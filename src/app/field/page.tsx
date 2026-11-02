import type { Metadata } from "next";
import { FieldView } from "@/components/pages/field";

export const metadata: Metadata = { title: "Field" };
export default function Page() {
  return <FieldView />;
}
