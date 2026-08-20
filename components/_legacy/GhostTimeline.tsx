"use client";

import { useEffect, useState } from "react";
import { AGENTS } from "@/lib/types";
import type { AgentId, AgentState } from "@/lib/types";
import type { RunStatus } from "@/lib/usePipeline";
import { GHOST_STAGES } from "@/lib/fixtures";

interface GhostTimelineProps {
  agentStates: Record<AgentId, AgentState>;
  elapsedMs: number;
  status: RunStatus;
}

export default function GhostTimeline({
  agentStates,
  elapsedMs,
  status,
}: GhostTimelineProps) {
  // Track B — traditional process. Creeps forward, never finishes.
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setStage((s) => {
        // hold on the final "expired" stage, then loop back to keep it running
        if (s >= GHOST_STAGES.length - 1) return 1;
        return s + 1;
      });
    }, 9000);
    return () => clearInterval(id);
  }, []);

  const doneCount = AGENTS.filter((a) => agentStates[a.id] === "COMPLETE").length;
  const elapsedS = (elapsedMs / 1000).toFixed(1);
  const running = status === "running";
  const finished = status === "complete" || status === "dispatched";
  const blocked = status === "blocked";
  const isExpired = stage >= GHOST_STAGES.length - 1;

  return (
    <div className="panel px-4 py-2.5">
      {/* Track A — NEXUS */}
      <div className="flex items-center gap-3">
        <span className="w-24 shrink-0 label text-signal">NEXUS</span>
        <div className="flex flex-1 items-center gap-1.5">
          {AGENTS.map((a, i) => {
            const st = agentStates[a.id];
            const on = st === "COMPLETE";
            const halted = st === "HALTED";
            return (
              <div key={a.id} className="flex flex-1 items-center gap-1.5">
                <span
                  className="h-2 w-2 shrink-0 rounded-full transition-colors"
                  style={{
                    background: halted
                      ? "var(--alert)"
                      : on
                        ? "var(--signal)"
                        : "var(--text-ghost)",
                  }}
                />
                {i < AGENTS.length - 1 && (
                  <span
                    className="h-px flex-1 transition-colors"
                    style={{
                      background:
                        on && agentStates[AGENTS[i + 1].id] !== "IDLE"
                          ? "var(--signal)"
                          : "var(--rule)",
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
        <span className="w-28 shrink-0 text-right telemetry text-[12px] tabular-nums tnum">
          {status === "idle" ? (
            <span className="text-text-ghost">—</span>
          ) : (
            <>
              <span className={blocked ? "text-alert" : "text-signal"}>{elapsedS}s</span>{" "}
              {finished && <span className="text-signal">✓</span>}
              {blocked && <span className="text-alert">⛔</span>}
              {running && <span className="text-text-dim">·{doneCount}/6</span>}
            </>
          )}
        </span>
      </div>

      {/* Track B — traditional */}
      <div className="mt-2 flex items-center gap-3">
        <span className="w-24 shrink-0 label text-text-dim">TRADITIONAL</span>
        <div className="flex flex-1 items-center">
          <div
            className="h-px flex-1"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, var(--text-ghost) 0 4px, transparent 4px 10px)",
            }}
          />
        </div>
        <span
          className="w-[19rem] shrink-0 text-right telemetry text-[11px]"
          style={{ color: isExpired ? "var(--caution)" : "var(--text-dim)" }}
        >
          {GHOST_STAGES[stage]}
        </span>
      </div>
    </div>
  );
}
