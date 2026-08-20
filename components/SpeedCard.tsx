"use client";

import { useEffect, useState } from "react";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import { AGENTS } from "@/lib/types";
import type { AgentId, AgentState } from "@/lib/types";
import type { RunStatus } from "@/lib/usePipeline";
import { GHOST_STAGES } from "@/lib/fixtures";

export default function SpeedCard({
  agentStates,
  elapsedMs,
  status,
}: {
  agentStates: Record<AgentId, AgentState>;
  elapsedMs: number;
  status: RunStatus;
}) {
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setStage((s) => (s >= GHOST_STAGES.length - 1 ? 1 : s + 1));
    }, 9000);
    return () => clearInterval(id);
  }, []);

  const done = AGENTS.filter((a) => agentStates[a.id] === "COMPLETE").length;
  const isExpired = stage >= GHOST_STAGES.length - 1;
  const elapsedS = (elapsedMs / 1000).toFixed(1);
  const blocked = status === "blocked";

  return (
    <Card>
      <CardContent sx={{ py: 1.75, "&:last-child": { pb: 1.75 } }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 1.25 }}>
          <BoltRoundedIcon fontSize="small" sx={{ color: "primary.main" }} />
          <Typography variant="overline" color="text.secondary">
            Speed vs Traditional Process
          </Typography>
        </Box>

        {/* NEXUS */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Typography variant="overline" sx={{ width: 92, color: "primary.main", flexShrink: 0 }}>
            NEXUS
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", flex: 1, gap: 0.5 }}>
            {AGENTS.map((a, i) => {
              const st = agentStates[a.id];
              const on = st === "COMPLETE";
              const halt = st === "HALTED";
              return (
                <Box key={a.id} sx={{ display: "flex", alignItems: "center", flex: 1, gap: 0.5 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: "50%", flexShrink: 0, bgcolor: halt ? "error.main" : on ? "primary.main" : "text.disabled", transition: "background-color .3s" }} />
                  {i < AGENTS.length - 1 && (
                    <Box sx={{ flex: 1, height: "1px", bgcolor: on && agentStates[AGENTS[i + 1].id] !== "IDLE" ? "primary.main" : "divider" }} />
                  )}
                </Box>
              );
            })}
          </Box>
          <Typography variant="caption" className="tnum" sx={{ width: 78, textAlign: "right", flexShrink: 0, color: blocked ? "error.main" : "primary.main" }}>
            {status === "idle" ? "—" : `${elapsedS}s`}
            {(status === "complete" || status === "dispatched") && " ✓"}
            {blocked && " ⛔"}
            {status === "running" && ` ·${done}/6`}
          </Typography>
        </Box>

        {/* TRADITIONAL */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mt: 1 }}>
          <Typography variant="overline" sx={{ width: 92, color: "text.secondary", flexShrink: 0 }}>
            Traditional
          </Typography>
          <Box sx={{ flex: 1, height: "1px", backgroundImage: "repeating-linear-gradient(90deg, #2E3A52 0 4px, transparent 4px 10px)" }} />
          <Typography variant="caption" sx={{ width: 240, textAlign: "right", flexShrink: 0, color: isExpired ? "warning.main" : "text.secondary", fontSize: 11 }}>
            {GHOST_STAGES[stage]}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}
