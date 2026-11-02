"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import { useStore } from "@/lib/store";
import { SITE } from "@/lib/site";
import { BottomBar, TopRail } from "./nav";
import { Cursor, SmoothScroll, ThemeSync, useReducedMotion } from "./effects";
import { Celebrations } from "./celebrations";
import { CommandIndex, CompanionDrawer, useCompanion } from "./overlays";
import { CloudSync } from "./sync";
import { Toaster } from "./toaster";

/** Routes that render without the app chrome (focus mode and the live exam want zero distraction). */
const BARE = ["/focus/session", "/chamber/live"];

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [cmd, setCmd] = useState(false);
  const showCompanion = useCompanion((s) => s.show);
  const onboarded = useStore((s) => s.profile.onboarded);
  const hydrated = useStore((s) => s.hydrated);
  const bare = BARE.some((b) => path.startsWith(b));
  const landing = path === "/" && hydrated && !onboarded;
  const reduced = useReducedMotion();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmd((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <MotionConfig reducedMotion={reduced ? "always" : "never"}>
      <a href="#main" className="sr-only z-[90] bg-amber px-3 py-2 text-amber-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <ThemeSync />
      <SmoothScroll />
      <Cursor />
      <CloudSync />
      {!bare && !landing && <TopRail onCommand={() => setCmd(true)} onCompanion={() => showCompanion()} />}
      <main id="main" className={bare || landing ? "relative z-[1]" : "relative z-[1] mx-auto max-w-[1400px] px-4 pb-28 md:px-8 lg:pb-16"}>
        {children}
      </main>
      {!bare && !landing && <Footer />}
      {!bare && !landing && <BottomBar />}
      <Celebrations />
      <CommandIndex open={cmd} onClose={() => setCmd(false)} />
      <CompanionDrawer />
      <Toaster />
    </MotionConfig>
  );
}

const LEGAL = [
  ["/pricing", "Pricing"],
  ["/terms", "Terms"],
  ["/privacy", "Privacy"],
  ["/refund", "Refunds"],
  ["/contact", "Contact"],
] as const;

export function Footer() {
  return (
    <footer className="relative z-[1] mx-auto mb-16 max-w-[1400px] px-4 pt-10 md:px-8 lg:mb-0">
      <div className="rule" />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 py-6">
        <p className="t-label">
          Meridian · INAIO Stage 1 preparation · {SITE.location}. {SITE.disclaimer}
        </p>
        <nav className="flex flex-wrap gap-x-5 gap-y-1 md:ml-auto" aria-label="Legal and policies">
          {LEGAL.map(([href, label]) => (
            <Link key={href} className="t-label inline-flex min-h-[32px] items-center hover:text-ink" href={href}>
              {label}
            </Link>
          ))}
          <a className="t-label inline-flex min-h-[32px] items-center hover:text-ink" href="https://inaio.in" target="_blank" rel="noreferrer">
            inaio.in
          </a>
        </nav>
      </div>
    </footer>
  );
}
