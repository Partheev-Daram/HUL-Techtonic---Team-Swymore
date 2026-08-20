"use client";

import { useEffect, useRef, useState } from "react";

// ------------------------------------------------------------
// prefers-reduced-motion — reactive
// ------------------------------------------------------------
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

// ------------------------------------------------------------
// Typewriter — reveals text char-by-char (§2.4: 12-18ms/char).
// When `active` flips true, it types out `text`. Respects reduced motion.
// ------------------------------------------------------------
export function useTypewriter(
  text: string,
  active: boolean,
  opts?: { speed?: number; startDelay?: number },
): { shown: string; done: boolean } {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState("");
  const [done, setDone] = useState(false);
  const raf = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!active) {
      setShown("");
      setDone(false);
      return;
    }
    if (reduced) {
      setShown(text);
      setDone(true);
      return;
    }
    setShown("");
    setDone(false);
    let i = 0;
    const speed = opts?.speed ?? 14;
    const startDelay = opts?.startDelay ?? 0;

    const tick = () => {
      i++;
      setShown(text.slice(0, i));
      if (i >= text.length) {
        setDone(true);
        return;
      }
      // slight jitter (12-18ms) so it feels computed, not metronomic
      const jitter = speed + Math.random() * 4 - 2;
      raf.current = setTimeout(tick, jitter);
    };
    raf.current = setTimeout(tick, startDelay);
    return () => {
      if (raf.current) clearTimeout(raf.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, active, reduced]);

  return { shown, done };
}

// ------------------------------------------------------------
// Count-up — animates a number from 0 to target when active.
// ------------------------------------------------------------
export function useCountUp(
  target: number,
  active: boolean,
  durationMs = 900,
): number {
  const reduced = useReducedMotion();
  const [val, setVal] = useState(0);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    if (!active) {
      setVal(0);
      return;
    }
    if (reduced) {
      setVal(target);
      return;
    }
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(target * eased);
      if (p < 1) {
        frame.current = requestAnimationFrame(step);
      } else {
        setVal(target);
      }
    };
    frame.current = requestAnimationFrame(step);
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [target, active, reduced, durationMs]);

  return val;
}

// ------------------------------------------------------------
// Live UTC clock — HH:MM:SS, ticks every second.
// ------------------------------------------------------------
export function useUtcClock(): string {
  // Start with a stable placeholder so server and client render identically,
  // then switch to the live time after mount (avoids hydration mismatch).
  const [t, setT] = useState<string>("--:--:--");
  useEffect(() => {
    setT(fmt(new Date()));
    const id = setInterval(() => setT(fmt(new Date())), 1000);
    return () => clearInterval(id);
  }, []);
  return t;
}

function fmt(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}`;
}

// small helper reused across components
export function utcStamp(withMs = false): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  const base = `${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}`;
  return withMs ? `${base}.${String(d.getUTCMilliseconds()).padStart(3, "0")}` : base;
}
