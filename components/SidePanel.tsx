"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import Chip from "@mui/material/Chip";
import SportsSoccerRoundedIcon from "@mui/icons-material/SportsSoccerRounded";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import ReportRoundedIcon from "@mui/icons-material/ReportRounded";
import SensorsRoundedIcon from "@mui/icons-material/SensorsRounded";
import SignalFeedList from "./SignalFeedList";
import type { PresetId } from "@/lib/types";

const PRESETS: {
  id: PresetId;
  label: string;
  desc: string;
  verdict: string;
  color: "warning" | "success" | "error";
  icon: React.ReactElement;
}[] = [
  { id: "REXONA", label: "Rexona", desc: "World Cup sub-board logo moment", verdict: "CAUTION", color: "warning", icon: <SportsSoccerRoundedIcon fontSize="small" /> },
  { id: "DOVE", label: "Dove", desc: "#FirstShave care moment", verdict: "SAFE", color: "success", icon: <FavoriteRoundedIcon fontSize="small" /> },
  { id: "TRAGEDY", label: "Stadium incident", desc: "Collapse with fatalities", verdict: "BLOCK", color: "error", icon: <ReportRoundedIcon fontSize="small" /> },
];

export default function SidePanel({
  onRunPreset,
  onPickSignal,
  disabled,
}: {
  onRunPreset: (id: PresetId) => void;
  onPickSignal: (tag: string) => void;
  disabled: boolean;
}) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
      <Box sx={{ px: 2, pt: 2, pb: 1 }}>
        <Typography variant="overline" color="text.secondary">
          Scenario Presets
        </Typography>
      </Box>
      <List sx={{ px: 1, pt: 0 }}>
        {PRESETS.map((p) => (
          <ListItemButton
            key={p.id}
            disabled={disabled}
            onClick={() => onRunPreset(p.id)}
            sx={{ borderRadius: 1, mb: 0.5, border: "1px solid", borderColor: "divider", alignItems: "flex-start", gap: 1, py: 1 }}
          >
            <Box sx={{ color: `${p.color}.main`, mt: 0.25 }}>{p.icon}</Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
                <Typography sx={{ fontWeight: 600, fontSize: 13.5 }}>{p.label}</Typography>
                <Chip label={p.verdict} size="small" color={p.color} variant="outlined" sx={{ height: 18, fontSize: 9.5 }} />
              </Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", lineHeight: 1.4 }}>
                {p.desc}
              </Typography>
            </Box>
          </ListItemButton>
        ))}
      </List>

      <Divider sx={{ mt: 1 }} />

      <Box sx={{ px: 2, pt: 1.5, pb: 0.5, display: "flex", alignItems: "center", gap: 0.75 }}>
        <SensorsRoundedIcon fontSize="small" sx={{ color: "primary.main" }} />
        <Typography variant="overline" color="text.secondary">
          Live Signal Feed
        </Typography>
      </Box>
      <Box sx={{ flex: 1, overflowY: "auto", pb: 2 }}>
        <SignalFeedList onPick={onPickSignal} />
      </Box>
    </Box>
  );
}
