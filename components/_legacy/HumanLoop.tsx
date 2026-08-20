"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { RunStatus } from "@/lib/usePipeline";

interface HumanLoopProps {
  status: RunStatus;
  onApprove: () => void;
  onReject: () => void;
  onRevise: (instruction: string) => void;
}

// §Phase 6 — the human gate. A real cycle: EDIT re-runs generation,
// APPROVE dispatches, REJECT stops.
export default function HumanLoop({
  status,
  onApprove,
  onReject,
  onRevise,
}: HumanLoopProps) {
  const [editing, setEditing] = useState(false);
  const [instruction, setInstruction] = useState("");

  if (status === "dispatched") {
    return (
      <div className="mt-3 flex items-center gap-2 border border-signal/40 bg-signal/10 px-3 py-2">
        <span className="inline-block h-2 w-2 rounded-full bg-signal" />
        <span className="label text-signal">DISPATCHED · decision logged to audit</span>
      </div>
    );
  }

  return (
    <div className="mt-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={onApprove}
          className="flex items-center gap-1.5 border border-signal/50 bg-signal/10 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-label text-signal transition-colors hover:bg-signal/20"
        >
          ✓ APPROVE
        </button>
        <button
          onClick={() => setEditing((e) => !e)}
          className="flex items-center gap-1.5 border border-caution/50 bg-caution/5 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-label text-caution transition-colors hover:bg-caution/15"
        >
          ✎ EDIT
        </button>
        <button
          onClick={onReject}
          className="flex items-center gap-1.5 border border-rule bg-surface-hi px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-label text-text-dim transition-colors hover:border-alert/50 hover:text-alert"
        >
          ✕ REJECT
        </button>
      </div>

      <AnimatePresence>
        {editing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-2 border border-caution/30 bg-void px-3 py-2">
              <span className="label text-caution">RE-BRIEF AGENT 4 · GENERATION</span>
              <textarea
                value={instruction}
                onChange={(e) => setInstruction(e.target.value)}
                rows={2}
                placeholder="e.g. warmer tone, drop the emoji, lead with the tagline…"
                className="mt-1.5 w-full resize-none rounded-sm border border-rule bg-surface px-2 py-1.5 font-mono text-[11px] text-text placeholder:text-text-ghost focus:border-caution/50 focus:outline-none"
              />
              <div className="mt-1.5 flex justify-end">
                <button
                  onClick={() => {
                    onRevise(instruction || "Refine tone and tighten copy");
                    setEditing(false);
                    setInstruction("");
                  }}
                  className="border border-caution/50 bg-caution/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-label text-caution transition-colors hover:bg-caution/20"
                >
                  ↻ RE-GENERATE
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
