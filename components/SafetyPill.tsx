"use client";

import type { Safety } from "@/lib/types";

const map: Record<Safety, { color: string; bg: string }> = {
  SAFE: { color: "var(--signal)", bg: "rgba(0,229,160,0.12)" },
  CAUTION: { color: "var(--caution)", bg: "rgba(255,176,32,0.12)" },
  BLOCK: { color: "var(--alert)", bg: "rgba(255,59,92,0.14)" },
};

export function SafetyPill({ safety }: { safety: Safety }) {
  const s = map[safety];
  return (
    <span
      className="inline-flex items-center gap-1 border px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-label"
      style={{ color: s.color, borderColor: s.color, background: s.bg }}
    >
      {safety === "BLOCK" ? "⛔ " : safety === "CAUTION" ? "⚠ " : "✓ "}
      {safety}
    </span>
  );
}

export function TierPill({ tier }: { tier: 1 | 2 | 3 }) {
  const color =
    tier === 1 ? "var(--signal)" : tier === 2 ? "var(--caution)" : "var(--alert)";
  return (
    <span
      className="inline-flex items-center border px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-label"
      style={{ color, borderColor: color, background: "transparent" }}
    >
      TIER {tier}
    </span>
  );
}
