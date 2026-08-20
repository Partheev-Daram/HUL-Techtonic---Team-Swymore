"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Card from "@mui/material/Card";
import Drawer from "@mui/material/Drawer";
import Typography from "@mui/material/Typography";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import AppTopBar from "@/components/AppTopBar";
import SidePanel from "@/components/SidePanel";
import SignalInputCard from "@/components/SignalInputCard";
import PipelineFlow from "@/components/PipelineFlow";
import EngineCard from "@/components/EngineCard";
import SpeedCard from "@/components/SpeedCard";
import AuditLogPanel from "@/components/AuditLogPanel";
import { usePipeline, type Source } from "@/lib/usePipeline";
import { FIXTURES } from "@/lib/fixtures";
import { AGENTS } from "@/lib/types";
import type { PresetId } from "@/lib/types";
import { audio } from "@/lib/audio";

const DRAWER_WIDTH = 304;

export default function Home() {
  const { state, run, reset, revise, approve, acknowledge, setInputText } = usePipeline();
  const [source, setSource] = useState<Source>("DEMO");
  const [muted, setMuted] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [snack, setSnack] = useState<string | null>(null);

  const running = state.status === "running";
  const blocked = state.status === "blocked";

  const scrollRef = useRef<HTMLDivElement>(null);
  const completeCount = AGENTS.filter(
    (a) => state.agentStates[a.id] === "COMPLETE" || state.agentStates[a.id] === "HALTED",
  ).length;

  // Follow the run downward so new engine cards + the approval gate come into view.
  useEffect(() => {
    if (state.status === "running" || state.status === "complete" || state.status === "blocked") {
      const el = scrollRef.current;
      if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [completeCount, state.status]);

  // Snackbar on dispatch.
  const prevStatus = useRef(state.status);
  useEffect(() => {
    if (prevStatus.current !== "dispatched" && state.status === "dispatched") {
      setSnack(`Dispatched — ${state.result?.relevance.brand ?? "assets"} approved and logged`);
    }
    prevStatus.current = state.status;
  }, [state.status, state.result]);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m;
      audio.setMuted(next);
      return next;
    });
  }, []);

  const toggleSource = useCallback(() => setSource((s) => (s === "DEMO" ? "LIVE" : "DEMO")), []);

  const runPreset = useCallback(
    (id: PresetId) => {
      setMobileOpen(false);
      setInputText(FIXTURES[id].input);
      void run({ input: FIXTURES[id].input, presetId: id, source });
    },
    [run, source, setInputText],
  );

  const runCustom = useCallback(() => {
    if (!state.input.trim()) return;
    void run({ input: state.input, source });
  }, [run, state.input, source]);

  const pickSignal = useCallback(
    (tag: string) => {
      if (!running) setInputText(tag);
    },
    [running, setInputText],
  );

  // Keyboard shortcuts: 1/2/3 presets, Cmd/Ctrl+Enter run.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = el?.tagName === "INPUT" || el?.tagName === "TEXTAREA";
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        runCustom();
        return;
      }
      if (typing || running) return;
      if (e.key === "1") runPreset("REXONA");
      if (e.key === "2") runPreset("DOVE");
      if (e.key === "3") runPreset("TRAGEDY");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [runPreset, runCustom, running]);

  const anyActive = AGENTS.some((a) => state.agentStates[a.id] !== "IDLE");

  const sidePanel = (
    <SidePanel onRunPreset={runPreset} onPickSignal={pickSignal} disabled={running} />
  );

  return (
    <Box sx={{ height: "100dvh", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <AppTopBar
        status={state.status}
        source={source}
        onToggleSource={toggleSource}
        muted={muted}
        onToggleMute={toggleMute}
        onMenu={() => setMobileOpen(true)}
      />

      <Box sx={{ flex: 1, display: "flex", minHeight: 0, position: "relative" }}>
        {/* permanent side rail (lg+) */}
        <Box
          sx={{
            display: { xs: "none", lg: "block" },
            width: DRAWER_WIDTH,
            flexShrink: 0,
            borderRight: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
            overflow: "hidden",
          }}
        >
          {sidePanel}
        </Box>

        {/* temporary drawer (mobile) */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ display: { lg: "none" }, "& .MuiDrawer-paper": { width: DRAWER_WIDTH, bgcolor: "background.paper", backgroundImage: "none" } }}
        >
          {sidePanel}
        </Drawer>

        {/* main scroll region */}
        <Box ref={scrollRef} sx={{ flex: 1, overflowY: "auto", p: { xs: 1.5, md: 2.5 }, ...(blocked ? { boxShadow: "inset 0 0 180px 20px rgba(255,59,92,0.14)" } : {}) }}>
          <Stack spacing={2} sx={{ maxWidth: 1120, mx: "auto", width: "100%" }}>
            <SignalInputCard
              value={state.input}
              onChange={setInputText}
              onRun={runCustom}
              disabled={running}
              running={running}
              elapsedMs={state.elapsedMs}
            />

            <PipelineFlow
              agentStates={state.agentStates}
              pulseEdge={state.pulseEdge}
              severed={state.severed}
              status={state.status}
              elapsedMs={state.elapsedMs}
            />

            {!anyActive && (
              <Card sx={{ py: 6, textAlign: "center" }}>
                <Typography variant="overline" color="text.disabled">
                  Standby
                </Typography>
                <Typography sx={{ maxWidth: 460, mx: "auto", mt: 1, color: "text.secondary", fontSize: 14, px: 2 }}>
                  Six engines idle. Pick a scenario, click a live feed signal, or paste your own —
                  NEXUS runs the loop from cultural moment to brand-safe creative, and shows you every engine&apos;s reasoning.
                </Typography>
              </Card>
            )}

            <AnimatePresence>
              {AGENTS.filter((a) => state.agentStates[a.id] !== "IDLE").map((a) => (
                <EngineCard
                  key={a.id}
                  agent={a}
                  state={state.agentStates[a.id]}
                  result={state.result}
                  status={state.status}
                  onApprove={approve}
                  onReject={reset}
                  onRevise={revise}
                  onAcknowledge={acknowledge}
                />
              ))}
            </AnimatePresence>

            <SpeedCard agentStates={state.agentStates} elapsedMs={state.elapsedMs} status={state.status} />
            <AuditLogPanel entries={state.audit} />
          </Stack>
        </Box>
      </Box>

      <Snackbar
        open={!!snack}
        autoHideDuration={4000}
        onClose={() => setSnack(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="success" variant="outlined" onClose={() => setSnack(null)} sx={{ bgcolor: "background.paper" }}>
          {snack}
        </Alert>
      </Snackbar>
    </Box>
  );
}
