"use client";

import { useStore } from "@/lib/store";
import { PageSkeleton } from "./ui";

/** Renders children only after IndexedDB state has loaded; shows a skeleton meanwhile. */
export function Hydrated({ children, fallback }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  const ok = useStore((s) => s.hydrated);
  return ok ? <>{children}</> : <>{fallback ?? <PageSkeleton />}</>;
}
