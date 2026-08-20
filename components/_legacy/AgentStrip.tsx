"use client";

import { motion } from "framer-motion";
import { AGENTS } from "@/lib/types";
import type { AgentId, AgentState } from "@/lib/types";

interface AgentStripProps {
  agentStates: Record<AgentId, AgentState>;
  pulseEdge: number | null;
  severed: boolean;
}

const W = 720;
const H = 92;
const NODE_R = 16;
const MARGIN = 54;

function nodeX(i: number): number {
  return MARGIN + (i * (W - 2 * MARGIN)) / (AGENTS.length - 1);
}
const NODE_Y = 32;

function stateStroke(st: AgentState): string {
  switch (st) {
    case "COMPLETE":
      return "var(--signal)";
    case "RUNNING":
      return "var(--signal)";
    case "HALTED":
      return "var(--alert)";
    default:
      return "var(--text-ghost)";
  }
}

export default function AgentStrip({
  agentStates,
  pulseEdge,
  severed,
}: AgentStripProps) {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full"
      role="img"
      aria-label="Six-agent pipeline graph"
    >
      {/* Connectors */}
      {AGENTS.slice(0, -1).map((_, i) => {
        const x1 = nodeX(i) + NODE_R;
        const x2 = nodeX(i + 1) - NODE_R;
        const fromDone = agentStates[AGENTS[i].id] === "COMPLETE";
        const isSevered = severed && i === 1; // edge between agent 2 and 3
        if (isSevered) {
          const mid = (x1 + x2) / 2;
          return (
            <g key={`edge-${i}`}>
              <line x1={x1} y1={NODE_Y} x2={mid - 6} y2={NODE_Y} stroke="var(--alert)" strokeWidth="2" />
              <line x1={mid + 6} y1={NODE_Y} x2={x2} y2={NODE_Y} stroke="var(--alert)" strokeWidth="2" />
              {/* spark */}
              <circle cx={mid - 6} cy={NODE_Y} r="2" fill="var(--alert)" />
              <circle cx={mid + 6} cy={NODE_Y} r="2" fill="var(--alert)" />
              <text x={mid} y={NODE_Y - 10} textAnchor="middle" style={{ font: "700 9px var(--font-jetbrains-mono)", fill: "var(--alert)" }}>✕</text>
            </g>
          );
        }
        return (
          <g key={`edge-${i}`}>
            <line
              x1={x1}
              y1={NODE_Y}
              x2={x2}
              y2={NODE_Y}
              stroke={fromDone ? "var(--signal)" : "var(--rule)"}
              strokeWidth={fromDone ? 2 : 1}
              strokeOpacity={fromDone ? 0.8 : 1}
            />
            {/* energy pulse */}
            {pulseEdge === i && (
              <motion.circle
                r="3.5"
                fill="var(--signal)"
                initial={{ cx: x1, opacity: 0 }}
                animate={{ cx: x2, opacity: [0, 1, 1, 0] }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                cy={NODE_Y}
              />
            )}
          </g>
        );
      })}

      {/* Nodes */}
      {AGENTS.map((a, i) => {
        const st = agentStates[a.id];
        const cx = nodeX(i);
        const stroke = stateStroke(st);
        const active = st === "RUNNING";
        const done = st === "COMPLETE";
        const halted = st === "HALTED";
        return (
          <g key={a.id}>
            {halted && (
              <circle cx={cx} cy={NODE_Y} r={NODE_R + 3} fill="none" stroke="var(--alert)" strokeWidth="1" strokeDasharray="2 3" opacity="0.5" />
            )}
            <motion.circle
              cx={cx}
              cy={NODE_Y}
              r={NODE_R}
              fill={done ? "rgba(0,229,160,0.10)" : "var(--surface-hi)"}
              stroke={stroke}
              strokeWidth={active || done ? 2 : 1}
              opacity={st === "IDLE" ? 0.4 : halted ? 0.45 : 1}
              animate={
                active
                  ? { strokeOpacity: [1, 0.4, 1] }
                  : { strokeOpacity: 1 }
              }
              transition={active ? { duration: 1.4, repeat: Infinity } : {}}
            />
            <text
              x={cx}
              y={NODE_Y + 4}
              textAnchor="middle"
              style={{
                font: "700 12px var(--font-jetbrains-mono)",
                fill: done ? "var(--signal)" : halted ? "var(--alert)" : active ? "var(--signal)" : "var(--text-dim)",
              }}
            >
              {done ? "✓" : halted ? "✕" : a.index}
            </text>
            <text
              x={cx}
              y={NODE_Y + NODE_R + 16}
              textAnchor="middle"
              style={{
                font: "700 9px var(--font-jetbrains-mono)",
                letterSpacing: "0.1em",
                fill: st === "IDLE" ? "var(--text-ghost)" : halted ? "var(--alert)" : "var(--text)",
              }}
            >
              {a.label}
            </text>
            <text
              x={cx}
              y={NODE_Y + NODE_R + 28}
              textAnchor="middle"
              style={{
                font: "400 7px var(--font-jetbrains-mono)",
                letterSpacing: "0.08em",
                fill: active ? "var(--signal)" : "var(--text-ghost)",
              }}
            >
              {active ? "PROCESSING" : halted ? "HALTED" : done ? "DONE" : "IDLE"}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
