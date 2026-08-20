"use client";

import { useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Header from "@/components/Header";
import SignalFeed from "@/components/SignalFeed";
import Seam from "@/components/Seam";
import SignalInput from "@/components/SignalInput";
import AgentGraph from "@/components/AgentGraph";
import GhostTimeline from "@/components/GhostTimeline";
import AuditLog from "@/components/AuditLog";
import { usePipeline, type Source } from "@/lib/usePipeline";
import { FIXTURES } from "@/lib/fixtures";
import type { PresetId } from "@/lib/types";
import { audio } from "@/lib/audio";

export default function Home() {
  const { state, run, reset, revise, approve, acknowledge, setInputText } =
    usePipeline();
  const [source, setSource] = useState<Source>("DEMO");
  const [muted, setMuted] = useState(true);

  const running = state.status === "running";
  const blocked = state.status === "blocked";

  const seamMode = blocked
    ? "severed"
    : state.status === "running" || state.status === "complete" || state.status === "dispatched"
      ? "complete"
      : "broken";

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m;
      audio.setMuted(next);
      return next;
    });
  }, []);

  const toggleSource = useCallback(() => {
    setSource((s) => (s === "DEMO" ? "LIVE" : "DEMO"));
  }, []);

  const handlePick = useCallback(
    (tag: string) => {
      if (running) return;
      setInputText(tag);
    },
    [running, setInputText],
  );

  const runPreset = useCallback(
    (id: PresetId) => {
      setInputText(FIXTURES[id].input);
      void run({ input: FIXTURES[id].input, presetId: id, source });
    },
    [run, source, setInputText],
  );

  const runCustom = useCallback(() => {
    if (!state.input.trim()) return;
    void run({ input: state.input, source });
  }, [run, state.input, source]);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-void lg:h-[100dvh] lg:overflow-hidden">
      <Header
        source={source}
        onToggleSource={toggleSource}
        muted={muted}
        onToggleMute={toggleMute}
      />

      {/* BLOCK desaturation wraps the working surface, header stays clear */}
      <div
        className={`flex flex-1 flex-col lg:overflow-hidden ${
          blocked ? "saturate-halt" : "saturate-normal"
        }`}
      >
        <main className="grid flex-1 grid-cols-1 gap-2 p-2 lg:grid-cols-[280px_1fr] lg:overflow-hidden">
          {/* Left rail — Signal Feed (hidden on small screens; the feed needs
              full height to read as "alive", so mobile drops it gracefully) */}
          <section className="panel hidden h-[240px] overflow-hidden lg:block lg:h-auto">
            <SignalFeed onPick={handlePick} />
          </section>

          {/* Right column */}
          <section className="flex min-h-0 flex-col gap-2 lg:overflow-hidden">
            <Seam mode={seamMode} />
            <SignalInput
              value={state.input}
              onChange={setInputText}
              onRunPreset={runPreset}
              onRunCustom={runCustom}
              disabled={running}
              running={running}
            />
            <div className="panel min-h-[440px] flex-1 overflow-hidden lg:min-h-0">
              <AgentGraph
                agentStates={state.agentStates}
                pulseEdge={state.pulseEdge}
                severed={state.severed}
                result={state.result}
                status={state.status}
                onApprove={approve}
                onReject={reset}
                onRevise={revise}
                onAcknowledge={acknowledge}
              />
            </div>
          </section>
        </main>

        {/* Ghost Timeline + Audit Log */}
        <div className="space-y-2 px-2 pb-2">
          <GhostTimeline
            agentStates={state.agentStates}
            elapsedMs={state.elapsedMs}
            status={state.status}
          />
          <AuditLog entries={state.audit} />
        </div>
      </div>

      {/* BLOCK red vignette — two slow breaths, only on halt */}
      <AnimatePresence>
        {blocked && (
          <motion.div
            className="fx-alert-vignette"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.35, 1, 0.5] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 3.2, ease: "easeInOut" }}
            aria-hidden
          />
        )}
      </AnimatePresence>
    </div>
  );
}
