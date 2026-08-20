"use client";

import Card from "@mui/material/Card";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { motion } from "framer-motion";
import { AGENTS } from "@/lib/types";
import type { AgentId, AgentState } from "@/lib/types";
import type { RunStatus } from "@/lib/usePipeline";

const stateColor = (st: AgentState) =>
  st === "COMPLETE" || st === "RUNNING"
    ? "primary.main"
    : st === "HALTED"
      ? "error.main"
      : "text.disabled";

function Node({ index, label, st }: { index: number; label: string; st: AgentState }) {
  const color = stateColor(st);
  const running = st === "RUNNING";
  const done = st === "COMPLETE";
  const halted = st === "HALTED";
  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.75, minWidth: 60 }}>
      <Box
        component={motion.div}
        animate={running ? { boxShadow: ["0 0 0 0 rgba(0,229,160,0.4)", "0 0 0 8px rgba(0,229,160,0)"] } : {}}
        transition={running ? { duration: 1.4, repeat: Infinity } : {}}
        sx={{
          width: 40,
          height: 40,
          borderRadius: "50%",
          border: "2px solid",
          borderColor: color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: done ? "rgba(0,229,160,0.1)" : halted ? "rgba(255,59,92,0.08)" : "background.paper",
          opacity: st === "IDLE" ? 0.5 : 1,
          color,
        }}
      >
        {done ? (
          <CheckRoundedIcon fontSize="small" />
        ) : halted ? (
          <CloseRoundedIcon fontSize="small" />
        ) : (
          <Typography className="tnum" sx={{ fontWeight: 700, fontSize: 14, color }}>
            {index}
          </Typography>
        )}
      </Box>
      <Typography sx={{ fontFamily: "var(--font-jetbrains-mono)", fontSize: 9.5, letterSpacing: "0.08em", color: st === "IDLE" ? "text.disabled" : "text.primary", fontWeight: 700 }}>
        {label}
      </Typography>
      <Typography sx={{ fontFamily: "var(--font-jetbrains-mono)", fontSize: 8, letterSpacing: "0.06em", color: running ? "primary.main" : "text.disabled" }}>
        {running ? "PROCESSING" : halted ? "HALTED" : done ? "DONE" : "IDLE"}
      </Typography>
    </Box>
  );
}

function Connector({ active, pulsing, severed }: { active: boolean; pulsing: boolean; severed: boolean }) {
  if (severed) {
    return (
      <Box sx={{ flex: 1, mt: 2.5, mx: 0.5, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
        <Box sx={{ position: "absolute", left: 0, width: "40%", height: 2, bgcolor: "error.main" }} />
        <Box sx={{ position: "absolute", right: 0, width: "40%", height: 2, bgcolor: "error.main" }} />
        <Typography sx={{ color: "error.main", fontSize: 12, fontWeight: 700, zIndex: 1 }}>✕</Typography>
      </Box>
    );
  }
  return (
    <Box sx={{ flex: 1, mt: 2.5, mx: 0.5, height: 2, bgcolor: active ? "primary.main" : "divider", position: "relative", opacity: active ? 0.85 : 1 }}>
      {pulsing && (
        <Box
          component={motion.div}
          initial={{ left: "0%", opacity: 0 }}
          animate={{ left: "100%", opacity: [0, 1, 1, 0] }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          sx={{ position: "absolute", top: -2.5, width: 7, height: 7, borderRadius: "50%", bgcolor: "primary.main", boxShadow: "0 0 8px #00E5A0" }}
        />
      )}
    </Box>
  );
}

export default function PipelineFlow({
  agentStates,
  pulseEdge,
  severed,
  status,
  elapsedMs,
}: {
  agentStates: Record<AgentId, AgentState>;
  pulseEdge: number | null;
  severed: boolean;
  status: RunStatus;
  elapsedMs: number;
}) {
  const done = AGENTS.filter((a) => agentStates[a.id] === "COMPLETE").length;
  return (
    <Card sx={{ p: 2 }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.5 }}>
        <Typography variant="overline" color="text.secondary">
          Six-Engine Pipeline
        </Typography>
        <Typography variant="caption" className="tnum" sx={{ color: status === "blocked" ? "error.main" : "primary.main" }}>
          {status === "idle" ? "STANDBY" : `${(elapsedMs / 1000).toFixed(1)}s · ${done}/6`}
          {status === "complete" || status === "dispatched" ? " ✓" : ""}
          {status === "blocked" ? " ⛔" : ""}
        </Typography>
      </Box>
      <Box sx={{ display: "flex", alignItems: "flex-start", overflowX: "auto", pb: 1 }}>
        {AGENTS.map((a, i) => (
          <Box key={a.id} sx={{ display: "flex", alignItems: "flex-start", flex: i < AGENTS.length - 1 ? 1 : "0 0 auto" }}>
            <Node index={a.index} label={a.label} st={agentStates[a.id]} />
            {i < AGENTS.length - 1 && (
              <Connector
                active={agentStates[a.id] === "COMPLETE" && agentStates[AGENTS[i + 1].id] !== "IDLE"}
                pulsing={pulseEdge === i}
                severed={severed && i === 1}
              />
            )}
          </Box>
        ))}
      </Box>
    </Card>
  );
}
