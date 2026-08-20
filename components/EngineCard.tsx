"use client";

import * as React from "react";
import { motion } from "framer-motion";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid2";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import LinearProgress from "@mui/material/LinearProgress";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Button from "@mui/material/Button";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import GppMaybeRoundedIcon from "@mui/icons-material/GppMaybeRounded";
import type { AgentDef, AgentState, PipelineResult } from "@/lib/types";
import type { RunStatus } from "@/lib/usePipeline";
import { SafetyChip, TierChip, TrajectoryChip, Field, Overline } from "./common";
import FitScore from "./FitScore";
import Sparkline from "./Sparkline";
import Typed from "./Typed";
import ApprovalActions from "./ApprovalActions";

function StatusChip({ state }: { state: AgentState }) {
  const map = {
    IDLE: { label: "IDLE", color: "default" as const },
    RUNNING: { label: "PROCESSING", color: "primary" as const },
    COMPLETE: { label: "COMPLETE", color: "primary" as const },
    HALTED: { label: "HALTED BY GOVERNANCE", color: "error" as const },
  }[state];
  return <Chip size="small" variant="outlined" color={map.color} label={map.label} sx={{ height: 22 }} />;
}

// ---------------- per-engine bodies ----------------

function MomentBody({ r, active }: { r: PipelineResult; active: boolean }) {
  const m = r.moment;
  return (
    <>
      <Typography sx={{ fontSize: 14, lineHeight: 1.65, mb: 2 }}>
        <Typed text={m.summary} active={active} />
      </Typography>
      <Grid container spacing={2}>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Field label="Trajectory">
            <TrajectoryChip trajectory={m.trajectory} />
          </Field>
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Field label="Velocity">
            <Typography className="tnum" sx={{ fontSize: 13 }}>{m.velocity}</Typography>
          </Field>
        </Grid>
        <Grid size={{ xs: 12, sm: 3 }}>
          <Field label="Response Window">
            <Typography className="tnum" sx={{ fontSize: 13, color: "warning.main" }}>{m.responseWindow}</Typography>
          </Field>
        </Grid>
        <Grid size={{ xs: 12, sm: 3 }}>
          <Overline sx={{ display: "block", mb: 0.5 }}>Virality Curve</Overline>
          <Sparkline data={m.trajectorySeries ?? [3, 4, 6, 5, 8, 12, 18, 24]} />
        </Grid>
      </Grid>
    </>
  );
}

function RelevanceBody({ r, active }: { r: PipelineResult; active: boolean }) {
  const rel = r.relevance;
  const accent = rel.safety === "BLOCK" ? "error.main" : rel.safety === "CAUTION" ? "warning.main" : "primary.main";
  return (
    <Grid container spacing={2.5} sx={{ alignItems: "center" }}>
      <Grid size={{ xs: 12, sm: "auto" }} sx={{ textAlign: "center" }}>
        <FitScore score={rel.fitScore} safety={rel.safety} active={active} />
      </Grid>
      <Grid size={{ xs: 12, sm: "grow" }}>
        <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" sx={{ mb: 1.25, rowGap: 1 }}>
          <Box>
            <Overline sx={{ display: "block" }}>Best-fit brand</Overline>
            <Typography variant="h5" sx={{ fontSize: 22 }}>{rel.brand}</Typography>
          </Box>
          <Box sx={{ ml: "auto" }}>
            <SafetyChip safety={rel.safety} />
          </Box>
        </Stack>
        <Field label="Tagline Alignment">
          <Typography sx={{ fontSize: 13, color: "text.secondary", lineHeight: 1.6 }}>{rel.taglineAlignment}</Typography>
        </Field>
        <Box sx={{ mt: 1.25, pl: 1.5, borderLeft: "2px solid", borderColor: accent }}>
          <Typography sx={{ fontSize: 13, lineHeight: 1.6, color: rel.safety === "BLOCK" ? "error.main" : "text.primary" }}>
            <Typed text={rel.safetyReason} active={active} cursor={false} />
          </Typography>
        </Box>
      </Grid>
    </Grid>
  );
}

function StrategyBody({ r, active }: { r: PipelineResult; active: boolean }) {
  if (!r.strategy) return null;
  const s = r.strategy;
  return (
    <Stack spacing={2}>
      <Field label="Recommended Format">
        <Typography sx={{ fontSize: 14 }}>{s.format}</Typography>
      </Field>
      <Box sx={{ pl: 1.5, borderLeft: "2px solid", borderColor: "primary.main" }}>
        <Overline>Message Hook</Overline>
        <Typography sx={{ fontStyle: "italic", fontSize: 15, mt: 0.5 }}>
          <Typed text={`“${s.messageHook}”`} active={active} />
        </Typography>
      </Box>
      <Box>
        <Overline sx={{ display: "block", mb: 0.75 }}>Priority Markets</Overline>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {s.markets.map((m) => (
            <Chip key={m} label={m} size="small" variant="outlined" color="info" />
          ))}
        </Stack>
      </Box>
    </Stack>
  );
}

function GenerationBody({ r, active }: { r: PipelineResult; active: boolean }) {
  if (!r.assets) return null;
  return (
    <Grid container spacing={2}>
      {r.assets.map((a, i) => (
        <Grid size={{ xs: 12, md: 4 }} key={`${a.market}-${i}`}>
          <Box sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1, p: 1.5, height: "100%", bgcolor: "rgba(5,7,13,0.5)" }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
              <Stack direction="row" spacing={0.75} alignItems="center">
                <Chip label={a.market} size="small" variant="outlined" color="info" sx={{ height: 18, fontSize: 9.5 }} />
                <Typography variant="caption" sx={{ color: "text.disabled" }}>{a.platform}</Typography>
              </Stack>
              {a.revision && a.revision > 1 && (
                <Chip label={`REVISION ${a.revision}`} size="small" color="warning" variant="outlined" sx={{ height: 18, fontSize: 9 }} />
              )}
            </Box>
            <Typography sx={{ fontStyle: "italic", fontSize: 13, lineHeight: 1.55 }}>
              <Typed text={a.caption} active={active} speed={9} />
            </Typography>
            <Divider sx={{ my: 1 }} />
            <Overline>Visual Brief</Overline>
            <Typography variant="caption" sx={{ display: "block", color: "text.secondary", lineHeight: 1.5, mt: 0.25, fontFamily: "inherit" }}>
              {a.visualBrief}
            </Typography>
          </Box>
        </Grid>
      ))}
    </Grid>
  );
}

function GovernanceBody({ r }: { r: PipelineResult }) {
  return (
    <Stack spacing={1.5}>
      <Box>
        <TierChip tier={r.governance.riskTier} />
      </Box>
      <Box>
        <Overline sx={{ display: "block", mb: 0.5 }}>Human must verify</Overline>
        <List dense disablePadding>
          {r.governance.checks.map((c, i) => (
            <ListItem key={i} disableGutters sx={{ alignItems: "flex-start", py: 0.25 }}>
              <ListItemIcon sx={{ minWidth: 26, mt: 0.5, color: "warning.main" }}>
                <ChevronRightRoundedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primaryTypographyProps={{ sx: { fontSize: 13, lineHeight: 1.55 } }} primary={c} />
            </ListItem>
          ))}
        </List>
      </Box>
    </Stack>
  );
}

function ApprovalBody({
  r,
  active,
  status,
  onApprove,
  onReject,
  onRevise,
  onAcknowledge,
}: {
  r: PipelineResult;
  active: boolean;
  status: RunStatus;
  onApprove: () => void;
  onReject: () => void;
  onRevise: (s: string) => void;
  onAcknowledge: () => void;
}) {
  if (r.relevance.safety === "BLOCK") {
    return (
      <Box>
        <Box sx={{ pl: 1.5, borderLeft: "2px solid", borderColor: "error.main", bgcolor: "rgba(255,59,92,0.05)", py: 1, pr: 1, borderRadius: "0 4px 4px 0" }}>
          <Overline sx={{ color: "error.main" }}>Recommended Action</Overline>
          <Typography variant="h5" sx={{ color: "error.main", fontSize: 20, mt: 0.5, letterSpacing: "0.04em" }}>
            NO BRAND RESPONSE
          </Typography>
          <Typography sx={{ fontSize: 13, color: "text.secondary", mt: 0.75, lineHeight: 1.6 }}>
            <Typed text={r.approval.summary} active={active} cursor={false} />
          </Typography>
        </Box>
        {status !== "dispatched" && (
          <Button variant="outlined" color="error" startIcon={<GppMaybeRoundedIcon />} onClick={onAcknowledge} sx={{ mt: 2 }}>
            Acknowledge
          </Button>
        )}
      </Box>
    );
  }
  return (
    <>
      <Typography sx={{ fontSize: 14, lineHeight: 1.65 }}>
        <Typed text={r.approval.summary} active={active} />
      </Typography>
      <ApprovalActions status={status} onApprove={onApprove} onReject={onReject} onRevise={onRevise} />
    </>
  );
}

// ---------------- wrapper ----------------

export default function EngineCard({
  agent,
  state,
  result,
  status,
  onApprove,
  onReject,
  onRevise,
  onAcknowledge,
}: {
  agent: AgentDef;
  state: AgentState;
  result: PipelineResult | null;
  status: RunStatus;
  onApprove: () => void;
  onReject: () => void;
  onRevise: (s: string) => void;
  onAcknowledge: () => void;
}) {
  const complete = state === "COMPLETE";
  const running = state === "RUNNING";
  const halted = state === "HALTED";
  const active = complete;
  const accent = halted ? "error.main" : complete ? "primary.main" : running ? "rgba(0,229,160,0.5)" : "divider";

  return (
    <Box component={motion.div} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <Card sx={{ borderLeft: "3px solid", borderLeftColor: accent, position: "relative", overflow: "hidden" }}>
        {running && (
          <Box sx={{ position: "absolute", top: 0, left: 0, right: 0 }}>
            <LinearProgress color="primary" sx={{ height: 2 }} />
          </Box>
        )}
        <CardContent>
          {/* header */}
          <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 1.5, mb: complete ? 2 : 1 }}>
            <Box sx={{ minWidth: 0 }}>
              <Box sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
                <Typography className="tnum" sx={{ fontFamily: "var(--font-jetbrains-mono)", color: "text.disabled", fontSize: 12 }}>
                  {String(agent.index).padStart(2, "0")}
                </Typography>
                <Typography variant="h6" sx={{ fontSize: 15, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  {agent.title}
                </Typography>
              </Box>
              <Typography variant="caption" sx={{ display: "block", color: "text.secondary", mt: 0.25, lineHeight: 1.45, maxWidth: 620 }}>
                {agent.role}
              </Typography>
            </Box>
            <StatusChip state={state} />
          </Box>

          {/* body */}
          {running && (
            <Typography variant="caption" sx={{ color: "text.secondary", fontFamily: "var(--font-jetbrains-mono)" }}>
              analysing signal<span className="type-cursor" />
            </Typography>
          )}
          {halted && (
            <Typography variant="caption" sx={{ color: "error.main", fontFamily: "var(--font-jetbrains-mono)" }}>
              Downstream engine suspended — no output generated. Governance verdict upstream.
            </Typography>
          )}
          {complete && result && (
            <>
              {agent.id === "MOMENT" && <MomentBody r={result} active={active} />}
              {agent.id === "RELEVANCE" && <RelevanceBody r={result} active={active} />}
              {agent.id === "STRATEGY" && <StrategyBody r={result} active={active} />}
              {agent.id === "GENERATION" && <GenerationBody r={result} active={active} />}
              {agent.id === "GOVERNANCE" && <GovernanceBody r={result} />}
              {agent.id === "APPROVAL" && (
                <ApprovalBody
                  r={result}
                  active={active}
                  status={status}
                  onApprove={onApprove}
                  onReject={onReject}
                  onRevise={onRevise}
                  onAcknowledge={onAcknowledge}
                />
              )}
            </>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
