"use client";

import * as React from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Typography from "@mui/material/Typography";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import WarningRoundedIcon from "@mui/icons-material/WarningRounded";
import BlockRoundedIcon from "@mui/icons-material/BlockRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import TrendingFlatRoundedIcon from "@mui/icons-material/TrendingFlatRounded";
import TrendingDownRoundedIcon from "@mui/icons-material/TrendingDownRounded";
import type { RiskTier, Safety, Trajectory } from "@/lib/types";

// ---- Safety verdict pill ----
export function SafetyChip({ safety, size = "small" }: { safety: Safety; size?: "small" | "medium" }) {
  const map = {
    SAFE: { color: "success" as const, icon: <CheckCircleRoundedIcon />, label: "SAFETY: SAFE" },
    CAUTION: { color: "warning" as const, icon: <WarningRoundedIcon />, label: "SAFETY: CAUTION" },
    BLOCK: { color: "error" as const, icon: <BlockRoundedIcon />, label: "SAFETY: BLOCK" },
  }[safety];
  return (
    <Chip
      size={size}
      variant="outlined"
      color={map.color}
      icon={map.icon}
      label={map.label}
      sx={{ fontWeight: 700, bgcolor: (t) => `${t.palette[map.color].main}14` }}
    />
  );
}

// ---- Risk tier pill ----
export function TierChip({ tier }: { tier: RiskTier }) {
  const map = {
    1: { color: "success" as const, text: "TIER 1 · PUBLISH ON APPROVAL" },
    2: { color: "warning" as const, text: "TIER 2 · REVIEW REQUIRED" },
    3: { color: "error" as const, text: "TIER 3 · ESCALATE" },
  }[tier];
  return (
    <Chip
      size="small"
      variant="outlined"
      color={map.color}
      label={`RISK: ${map.text}`}
      sx={{ fontWeight: 700 }}
    />
  );
}

// ---- Trajectory pill ----
export function TrajectoryChip({ trajectory }: { trajectory: Trajectory }) {
  const map: Record<Trajectory, { icon: React.ReactElement; color: string }> = {
    Emerging: { icon: <TrendingUpRoundedIcon fontSize="small" />, color: "info.main" },
    Spiking: { icon: <TrendingUpRoundedIcon fontSize="small" />, color: "primary.main" },
    Peaking: { icon: <TrendingFlatRoundedIcon fontSize="small" />, color: "warning.main" },
    Fading: { icon: <TrendingDownRoundedIcon fontSize="small" />, color: "text.secondary" },
  };
  const m = map[trajectory];
  return (
    <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, color: m.color }}>
      {m.icon}
      <Typography component="span" sx={{ fontWeight: 700, fontSize: 15 }}>
        {trajectory}
      </Typography>
    </Box>
  );
}

// ---- Labeled field (overline label + value) ----
export function Field({
  label,
  children,
  align = "left",
}: {
  label: string;
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <Box sx={{ textAlign: align }}>
      <Typography variant="overline" color="text.secondary" sx={{ display: "block", lineHeight: 1.6 }}>
        {label}
      </Typography>
      <Box sx={{ fontSize: 14, color: "text.primary", mt: 0.25 }}>{children}</Box>
    </Box>
  );
}

// ---- Section label (mono overline used across the app) ----
export function Overline({ children, sx }: { children: React.ReactNode; sx?: object }) {
  return (
    <Typography variant="overline" color="text.secondary" sx={sx}>
      {children}
    </Typography>
  );
}
