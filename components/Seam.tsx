"use client";

import { motion } from "framer-motion";

interface SeamProps {
  // "broken" idle, "complete" when a healthy pipeline runs, "severed" on BLOCK
  mode: "broken" | "complete" | "severed";
}

// §4.3 — THE SEAM. Two engines that already exist, and the gap NEXUS closes.
export default function Seam({ mode }: SeamProps) {
  const complete = mode === "complete";
  const severed = mode === "severed";
  const gapColor = severed ? "var(--alert)" : complete ? "var(--signal)" : "var(--alert)";

  return (
    <div className="panel px-3 py-2.5">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="label text-text-dim">The Seam</span>
        <span className="label text-text-ghost">
          {complete ? "LOOP CLOSED" : severed ? "LOOP HELD" : "LOOP OPEN"}
        </span>
      </div>

      <svg viewBox="0 0 720 96" className="w-full" role="img" aria-label="The gap NEXUS closes between listening and generation">
        <defs>
          <linearGradient id="seamGlow" x1="0" x2="1">
            <stop offset="0" stopColor="var(--signal)" stopOpacity="0" />
            <stop offset="0.5" stopColor="var(--signal)" stopOpacity="1" />
            <stop offset="1" stopColor="var(--signal)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Left node — PDC */}
        <g>
          <rect x="8" y="26" width="188" height="44" rx="3" fill="var(--surface-hi)" stroke="var(--rule)" />
          <text x="102" y="46" textAnchor="middle" className="fill-[var(--text)]" style={{ font: "700 12px var(--font-space-grotesk)", letterSpacing: "0.06em" }}>PDC</text>
          <text x="102" y="60" textAnchor="middle" style={{ font: "400 8px var(--font-jetbrains-mono)", letterSpacing: "0.14em", fill: "var(--text-dim)" }}>LISTENING · EXISTS</text>
        </g>

        {/* Right node — SKETCH PRO / BRAND DNAi */}
        <g>
          <rect x="524" y="26" width="188" height="44" rx="3" fill="var(--surface-hi)" stroke="var(--rule)" />
          <text x="618" y="46" textAnchor="middle" className="fill-[var(--text)]" style={{ font: "700 11px var(--font-space-grotesk)", letterSpacing: "0.04em" }}>SKETCH PRO / DNAi</text>
          <text x="618" y="60" textAnchor="middle" style={{ font: "400 8px var(--font-jetbrains-mono)", letterSpacing: "0.14em", fill: "var(--text-dim)" }}>GENERATION · EXISTS</text>
        </g>

        {/* The connection between them */}
        {complete ? (
          <>
            <line x1="196" y1="48" x2="524" y2="48" stroke="var(--signal)" strokeWidth="2" />
            <motion.line
              x1="196" y1="48" x2="524" y2="48"
              stroke="url(#seamGlow)" strokeWidth="4"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.2, 1, 0.2] }}
              transition={{ duration: 1.6, repeat: Infinity }}
            />
          </>
        ) : (
          <>
            {/* broken dashed halves */}
            <line x1="196" y1="48" x2={severed ? "330" : "342"} y2="48" stroke={gapColor} strokeOpacity="0.7" strokeWidth="2" strokeDasharray="5 5" />
            <line x1={severed ? "390" : "378"} y1="48" x2="524" y2="48" stroke={gapColor} strokeOpacity="0.7" strokeWidth="2" strokeDasharray="5 5" />
          </>
        )}

        {/* THE GAP marker */}
        {!complete && (
          <text x="360" y="34" textAnchor="middle" style={{ font: "700 10px var(--font-jetbrains-mono)", letterSpacing: "0.12em", fill: gapColor }}>
            {severed ? "⚡ HELD ⚡" : "⚡ THE GAP ⚡"}
          </text>
        )}

        {/* NEXUS node rising into the break */}
        <line x1="360" y1="88" x2="360" y2={complete ? "50" : "58"} stroke={complete ? "var(--signal)" : "var(--text-dim)"} strokeWidth="2" strokeDasharray={complete ? "0" : "3 3"} />
        <rect x="316" y="76" width="88" height="20" rx="3" fill={complete ? "rgba(0,229,160,0.12)" : "var(--surface-hi)"} stroke={complete ? "var(--signal)" : "var(--rule)"} />
        <text x="360" y="90" textAnchor="middle" style={{ font: "700 10px var(--font-space-grotesk)", letterSpacing: "0.14em", fill: complete ? "var(--signal)" : "var(--text)" }}>NEXUS</text>
      </svg>
    </div>
  );
}
