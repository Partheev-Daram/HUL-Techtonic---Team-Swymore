"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FEED_SIGNALS } from "@/lib/fixtures";
import type { Heat, LiveSignal } from "@/lib/types";
import { audio } from "@/lib/audio";
import Sparkline from "./Sparkline";

const MAX_ROWS = 9;

const heatColor: Record<Heat, string> = {
  noise: "var(--text-ghost)",
  warm: "var(--trace)",
  spike: "var(--signal)",
};

function makeSpark(heat: Heat): number[] {
  const n = 10;
  const out: number[] = [];
  let v = 5 + Math.random() * 3;
  const drift = heat === "spike" ? 1.9 : heat === "warm" ? 0.9 : 0.1;
  for (let i = 0; i < n; i++) {
    v += (Math.random() - 0.35) * 2 + drift;
    out.push(Math.max(0, v));
  }
  return out;
}

let seq = 0;
function makeSignal(): LiveSignal {
  const base = FEED_SIGNALS[Math.floor(Math.random() * FEED_SIGNALS.length)];
  const jitter = 1 + (Math.random() * 0.3 - 0.15); // ±15%
  return {
    ...base,
    key: `sig-${seq++}`,
    liveVelocity: Math.round(base.velocity * jitter),
    spark: makeSpark(base.heat),
  };
}

const AGO = ["just now", "1m ago", "3m ago", "7m ago", "12m ago", "18m ago"];

interface SignalFeedProps {
  onPick: (tag: string) => void;
}

export default function SignalFeed({ onPick }: SignalFeedProps) {
  // Start empty so SSR and first client paint match; seed on mount (the
  // randomised signals only exist client-side, avoiding hydration mismatch).
  const [rows, setRows] = useState<LiveSignal[]>([]);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    setRows(Array.from({ length: MAX_ROWS }, makeSignal));
    const push = () => {
      const s = makeSignal();
      if (s.heat !== "noise") audio.play("tick");
      setRows((prev) => {
        const next = [...prev, s];
        return next.length > MAX_ROWS ? next.slice(next.length - MAX_ROWS) : next;
      });
      timer = setTimeout(push, 2500 + Math.random() * 1500);
    };
    let timer = setTimeout(push, 2600);
    return () => {
      clearTimeout(timer);
      mounted.current = false;
    };
  }, []);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-rule px-3 py-2">
        <span className="label text-text-dim">Signal Feed</span>
        <span className="label text-signal/70">◉ LIVE</span>
      </div>

      <div className="relative flex-1 overflow-hidden px-2 py-2">
        {/* fade mask at top */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-8 bg-gradient-to-b from-surface to-transparent" />
        <div className="flex h-full flex-col justify-end gap-1.5">
          {/* No AnimatePresence exit — items unmount instantly when sliced out
              (they sit behind the top fade mask, so the removal is invisible).
              This keeps the DOM bounded even if animations are throttled. */}
          {rows.map((s, i) => {
              const c = heatColor[s.heat];
              const isNewest = i === rows.length - 1;
              return (
                <motion.button
                  key={s.key}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: i === 0 ? 0.45 : 1, y: 0 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  onClick={() => onPick(s.tag)}
                  className="group w-full rounded-sm border border-transparent px-1.5 py-1 text-left transition-colors hover:border-rule hover:bg-surface-hi"
                  title="Load this signal into the input"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {s.heat === "spike" && (
                        <span
                          className="inline-block h-1.5 w-1.5 shrink-0 rounded-full animate-signal-pulse"
                          style={{ background: c }}
                        />
                      )}
                      <span
                        className="truncate text-[12px] font-medium"
                        style={{ color: c }}
                      >
                        {s.tag}
                      </span>
                    </div>
                    <Sparkline
                      data={s.spark}
                      color={c}
                      climbing={s.heat !== "noise"}
                    />
                  </div>
                  <div className="mt-0.5 flex items-center justify-between">
                    <span className="telemetry text-[9px] uppercase tracking-label text-text-ghost">
                      {s.platform} · {AGO[Math.min(rows.length - 1 - i, AGO.length - 1)]}
                    </span>
                    <span
                      className="telemetry text-[10px] tabular-nums tnum"
                      style={{ color: s.heat === "noise" ? "var(--text-dim)" : c }}
                    >
                      {s.heat === "spike" ? "◆ " : "▲ "}
                      {(s.liveVelocity / 1000).toFixed(1)}k/min
                    </span>
                  </div>
                  {s.heat === "spike" && isNewest && (
                    <div className="mt-0.5">
                      <span className="telemetry text-[8px] uppercase tracking-label text-signal">
                        ◆ SPIKING
                      </span>
                    </div>
                  )}
                </motion.button>
              );
            })}
        </div>
      </div>
    </div>
  );
}
