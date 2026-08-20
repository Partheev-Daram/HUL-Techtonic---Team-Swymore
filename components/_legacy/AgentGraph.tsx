"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence } from "framer-motion";
import { AGENTS } from "@/lib/types";
import type { AgentId, AgentState, PipelineResult } from "@/lib/types";
import type { RunStatus } from "@/lib/usePipeline";
import AgentStrip from "./AgentStrip";
import AgentCard from "./AgentCard";

interface AgentGraphProps {
  agentStates: Record<AgentId, AgentState>;
  pulseEdge: number | null;
  severed: boolean;
  result: PipelineResult | null;
  status: RunStatus;
  onApprove: () => void;
  onReject: () => void;
  onRevise: (s: string) => void;
  onAcknowledge: () => void;
}

export default function AgentGraph({
  agentStates,
  pulseEdge,
  severed,
  result,
  status,
  onApprove,
  onReject,
  onRevise,
  onAcknowledge,
}: AgentGraphProps) {
  const anyActive = AGENTS.some((a) => agentStates[a.id] !== "IDLE");

  // Follow the action: keep the output panel scrolled to the most recent card
  // so the run naturally ends on the APPROVAL gate (the human decision).
  const scrollRef = useRef<HTMLDivElement>(null);
  const completeCount = AGENTS.filter(
    (a) => agentStates[a.id] === "COMPLETE" || agentStates[a.id] === "HALTED",
  ).length;
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [completeCount, status]);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-rule px-3 py-2">
        <span className="label text-text-dim">Agent Graph · 6 nodes</span>
      </div>

      {/* Node strip */}
      <div className="px-3 py-3">
        <AgentStrip agentStates={agentStates} pulseEdge={pulseEdge} severed={severed} />
      </div>

      {/* Expanded outputs */}
      <div ref={scrollRef} className="flex-1 space-y-2 overflow-y-auto px-3 pb-3">
        {!anyActive && (
          <div className="flex h-full min-h-[160px] flex-col items-center justify-center gap-2 text-center">
            <span className="label text-text-ghost">STANDBY</span>
            <p className="max-w-sm text-[12px] leading-relaxed text-text-dim">
              Six agents idle. Click a signal in the feed, choose a preset, or paste
              your own — NEXUS will run the loop from moment to brand-safe creative.
            </p>
          </div>
        )}
        <AnimatePresence>
          {AGENTS.filter((a) => agentStates[a.id] !== "IDLE").map((a) => (
            <AgentCard
              key={a.id}
              agent={a}
              state={agentStates[a.id]}
              result={result}
              status={status}
              onApprove={onApprove}
              onReject={onReject}
              onRevise={onRevise}
              onAcknowledge={onAcknowledge}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
