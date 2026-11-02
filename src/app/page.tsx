"use client";

import { useStore } from "@/lib/store";
import { Bridge } from "@/components/pages/bridge";
import { Landing } from "@/components/pages/landing";

export default function Home() {
  const hydrated = useStore((s) => s.hydrated);
  const onboarded = useStore((s) => s.profile.onboarded);
  if (!hydrated)
    return (
      <div className="flex min-h-[80vh] items-center justify-center" aria-busy="true">
        <div className="skeleton h-40 w-40 rounded-full" />
      </div>
    );
  return onboarded ? <Bridge /> : <Landing />;
}
