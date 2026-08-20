"use client";

import { useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import Typography from "@mui/material/Typography";
import { AnimatePresence, motion } from "framer-motion";
import { FEED_SIGNALS } from "@/lib/fixtures";
import type { Heat, LiveSignal } from "@/lib/types";
import { audio } from "@/lib/audio";

const MAX = 7;
const heatColor: Record<Heat, string> = {
  noise: "text.disabled",
  warm: "info.main",
  spike: "primary.main",
};

function spark(heat: Heat): number[] {
  const drift = heat === "spike" ? 1.9 : heat === "warm" ? 0.9 : 0.15;
  let v = 5 + Math.random() * 3;
  return Array.from({ length: 9 }, () => {
    v += (Math.random() - 0.35) * 2 + drift;
    return Math.max(0, v);
  });
}

let seq = 0;
function make(): LiveSignal {
  const base = FEED_SIGNALS[Math.floor(Math.random() * FEED_SIGNALS.length)];
  const j = 1 + (Math.random() * 0.3 - 0.15);
  return { ...base, key: `s${seq++}`, liveVelocity: Math.round(base.velocity * j), spark: spark(base.heat) };
}

function MiniSpark({ data, color }: { data: number[]; color: string }) {
  const w = 40;
  const h = 14;
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const r = max - min || 1;
  const step = w / (data.length - 1);
  const pts = data.map((d, i) => `${(i * step).toFixed(1)},${(h - ((d - min) / r) * h).toFixed(1)}`).join(" ");
  return (
    <svg width={w} height={h} style={{ overflow: "visible", opacity: 0.9 }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function SignalFeedList({ onPick }: { onPick: (tag: string) => void }) {
  const [rows, setRows] = useState<LiveSignal[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setRows(Array.from({ length: MAX }, make));
    const push = () => {
      const s = make();
      if (s.heat !== "noise") audio.play("tick");
      setRows((prev) => {
        const next = [...prev, s];
        return next.length > MAX ? next.slice(next.length - MAX) : next;
      });
      timer.current = setTimeout(push, 2600 + Math.random() * 1500);
    };
    timer.current = setTimeout(push, 2600);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  return (
    <List dense disablePadding sx={{ px: 1 }}>
      <AnimatePresence initial={false}>
        {rows.map((s) => {
          const c = heatColor[s.heat];
          const raw = s.heat === "noise" ? "#6B7A99" : s.heat === "warm" ? "#4DA6FF" : "#00E5A0";
          return (
            <motion.div
              key={s.key}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <ListItemButton
                onClick={() => onPick(s.tag)}
                sx={{ borderRadius: 1, py: 0.5, px: 1, mb: 0.25 }}
              >
                <Box sx={{ width: "100%" }}>
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, minWidth: 0 }}>
                      {s.heat === "spike" && (
                        <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: c, flexShrink: 0, animation: "spk 1.4s ease-in-out infinite", "@keyframes spk": { "0%,100%": { opacity: 1 }, "50%": { opacity: 0.4 } } }} />
                      )}
                      <Typography noWrap sx={{ fontSize: 12.5, fontWeight: 500, color: c }}>
                        {s.tag}
                      </Typography>
                    </Box>
                    <MiniSpark data={s.spark} color={raw} />
                  </Box>
                  <Box sx={{ display: "flex", justifyContent: "space-between", mt: 0.25 }}>
                    <Typography variant="caption" sx={{ color: "text.disabled", fontSize: 9.5 }}>
                      {s.platform}
                    </Typography>
                    <Typography variant="caption" className="tnum" sx={{ color: s.heat === "noise" ? "text.secondary" : c, fontSize: 10 }}>
                      {s.heat === "spike" ? "◆ " : "▲ "}
                      {(s.liveVelocity / 1000).toFixed(1)}k/min
                    </Typography>
                  </Box>
                </Box>
              </ListItemButton>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </List>
  );
}
