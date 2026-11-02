"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { useStore } from "@/lib/store";

/** True when the user (OS or in-app setting) wants reduced motion. */
export function useReducedMotion() {
  const pref = useStore((s) => s.profile.motion);
  const [os, setOs] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setOs(m.matches);
    const on = () => setOs(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return pref === "reduced" || (pref === "system" && os);
}

/** Mirrors theme and motion preferences onto <html> and localStorage (for the no-flash boot script). */
export function ThemeSync() {
  const theme = useStore((s) => s.profile.theme);
  const hydrated = useStore((s) => s.hydrated);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("meridian.theme", theme);
    } catch {
      /* private mode */
    }
  }, [theme, hydrated]);
  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? "reduced" : "full";
  }, [reduced]);
  return null;
}

/**
 * Lenis smooth scrolling, tuned slightly slower than native (lerp 0.085). Disabled for reduced
 * motion, when the user turns it off, and on touch devices (native momentum is better there).
 * Keyboard, scrollbar and find-in-page keep working because Lenis drives native scroll position.
 */
export function SmoothScroll() {
  const reduced = useReducedMotion();
  const enabled = useStore((s) => s.profile.smoothScroll);
  const path = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (reduced || !enabled || coarse) return;
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true, syncTouch: false, prevent: (n) => !!(n as HTMLElement).closest?.("[data-lenis-prevent]") });
    lenisRef.current = lenis;
    let raf = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduced, enabled]);
  useEffect(() => {
    if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }, [path]);
  return null;
}

/**
 * Instrument cursor: a dot that tracks exactly, plus a reticle that eases behind it. Over
 * interactive elements the reticle locks onto the element's bounds as corner brackets. Elements
 * with data-cursor="Label" show that label beside the reticle. Desktop fine pointers only.
 */
export function Cursor() {
  const reduced = useReducedMotion();
  const enabled = useStore((s) => s.profile.cursor);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine || !enabled || reduced) {
      setActive(false);
      document.documentElement.classList.remove("has-cursor");
      return;
    }
    setActive(true);
    document.documentElement.classList.add("has-cursor");
    let x = -100,
      y = -100,
      rx = -100,
      ry = -100,
      rw = 26,
      rh = 26;
    let target: { x: number; y: number; w: number; h: number } | null = null;
    let raf = 0;
    let visible = false;

    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!visible && dot.current && ring.current) {
        visible = true;
        dot.current.style.opacity = "1";
        ring.current.style.opacity = "1";
      }
      const el = (e.target as HTMLElement)?.closest?.("a, button, [role='button'], [data-cursor], label, summary, select") as HTMLElement | null;
      if (el && !el.hasAttribute("disabled")) {
        const r = el.getBoundingClientRect();
        const small = r.width < 160 && r.height < 80;
        target = small ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width + 10, h: r.height + 10 } : null;
        const text = el.getAttribute("data-cursor");
        if (label.current) {
          label.current.textContent = text && text !== "nav" ? text : "";
          label.current.style.opacity = text && text !== "nav" ? "1" : "0";
        }
        ring.current?.classList.toggle("is-lock", small);
        ring.current?.classList.toggle("is-hover", !small);
      } else {
        target = null;
        ring.current?.classList.remove("is-lock", "is-hover");
        if (label.current) label.current.style.opacity = "0";
      }
    };
    const onLeave = () => {
      visible = false;
      if (dot.current) dot.current.style.opacity = "0";
      if (ring.current) ring.current.style.opacity = "0";
    };
    const onDown = () => ring.current?.classList.add("is-down");
    const onUp = () => ring.current?.classList.remove("is-down");
    const loop = () => {
      const tx = target ? target.x : x;
      const ty = target ? target.y : y;
      const tw = target ? target.w : 26;
      const th = target ? target.h : 26;
      rx += (tx - rx) * 0.22;
      ry += (ty - ry) * 0.22;
      rw += (tw - rw) * 0.2;
      rh += (th - rh) * 0.2;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (ring.current) {
        ring.current.style.transform = `translate3d(${rx - rw / 2}px, ${ry - rh / 2}px, 0)`;
        ring.current.style.width = `${rw}px`;
        ring.current.style.height = `${rh}px`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.classList.remove("has-cursor");
    };
  }, [enabled, reduced]);

  if (!active) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[100]">
      <div ref={dot} className="absolute left-0 top-0 -ml-[2px] -mt-[2px] h-1 w-1 bg-amber opacity-0" />
      <div ref={ring} className="cursor-ring absolute left-0 top-0 opacity-0">
        <span className="c tl" />
        <span className="c tr" />
        <span className="c bl" />
        <span className="c br" />
        <span ref={label} className="absolute left-full top-1/2 ml-3 -translate-y-1/2 whitespace-nowrap bg-ink px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-bg opacity-0 transition-opacity" />
      </div>
      <style>{`
        .cursor-ring { transition: opacity .2s; }
        .cursor-ring .c { position:absolute; width:6px; height:6px; border-color: var(--ink-2); border-style: solid; border-width:0; transition: border-color .2s, width .2s, height .2s; }
        .cursor-ring .tl { left:0; top:0; border-left-width:1px; border-top-width:1px }
        .cursor-ring .tr { right:0; top:0; border-right-width:1px; border-top-width:1px }
        .cursor-ring .bl { left:0; bottom:0; border-left-width:1px; border-bottom-width:1px }
        .cursor-ring .br { right:0; bottom:0; border-right-width:1px; border-bottom-width:1px }
        .cursor-ring.is-lock .c { border-color: var(--amber); width:8px; height:8px }
        .cursor-ring.is-hover .c { border-color: var(--ink) }
        .cursor-ring.is-down .c { width:3px; height:3px }
      `}</style>
    </div>
  );
}
