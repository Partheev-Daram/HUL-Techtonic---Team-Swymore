"use client";

import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import VolumeUpRoundedIcon from "@mui/icons-material/VolumeUpRounded";
import VolumeOffRoundedIcon from "@mui/icons-material/VolumeOffRounded";
import { useUtcClock } from "@/lib/hooks";
import type { RunStatus, Source } from "@/lib/usePipeline";

const statusColor: Record<RunStatus, string> = {
  idle: "text.secondary",
  running: "primary.main",
  complete: "primary.main",
  blocked: "error.main",
  dispatched: "primary.main",
};

export default function AppTopBar({
  status,
  source,
  onToggleSource,
  muted,
  onToggleMute,
  onMenu,
}: {
  status: RunStatus;
  source: Source;
  onToggleSource: () => void;
  muted: boolean;
  onToggleMute: () => void;
  onMenu: () => void;
}) {
  const clock = useUtcClock();
  const statusText = status.toUpperCase();

  return (
    <AppBar position="sticky">
      <Toolbar variant="dense" sx={{ gap: 1.5, minHeight: 56 }}>
        <IconButton
          edge="start"
          onClick={onMenu}
          sx={{ display: { lg: "none" }, color: "text.secondary" }}
          aria-label="Toggle panel"
        >
          <MenuRoundedIcon />
        </IconButton>

        {/* Identity */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
          <Box
            sx={{
              width: 9,
              height: 9,
              borderRadius: "50%",
              bgcolor: "primary.main",
              boxShadow: "0 0 10px var(--font-fallback, #00E5A0)",
              animation: "nexusPulse 2s ease-in-out infinite",
              "@keyframes nexusPulse": {
                "0%,100%": { opacity: 1 },
                "50%": { opacity: 0.4 },
              },
            }}
          />
          <Typography variant="h6" sx={{ fontSize: 16, letterSpacing: "0.06em" }}>
            NEXUS
          </Typography>
          <Typography
            variant="overline"
            color="text.secondary"
            sx={{ display: { xs: "none", sm: "block" } }}
          >
            Brand Response Engine
          </Typography>
        </Box>

        <Box sx={{ flex: 1 }} />

        {/* Status cluster */}
        <Typography
          variant="caption"
          sx={{ display: { xs: "none", md: "block" }, color: "text.secondary" }}
        >
          SYS.STAT:{" "}
          <Box component="span" sx={{ color: "primary.main" }}>
            ONLINE
          </Box>
        </Typography>
        <Typography
          variant="caption"
          sx={{ display: { xs: "none", sm: "block" }, color: "text.secondary" }}
        >
          PIPELINE:{" "}
          <Box component="span" sx={{ color: statusColor[status], fontWeight: 700 }}>
            {statusText}
          </Box>
        </Typography>
        <Typography variant="caption" className="tnum" sx={{ color: "text.primary" }}>
          <Box component="span" sx={{ color: "text.disabled" }}>
            UTC
          </Box>{" "}
          {clock}
        </Typography>

        <Tooltip title="DEMO runs from fixtures. LIVE would call Gemini (falls back to fixtures with no key).">
          <Chip
            size="small"
            variant="outlined"
            onClick={onToggleSource}
            label={
              <Box component="span" sx={{ letterSpacing: "0.1em" }}>
                <Box component="span" sx={{ color: source === "DEMO" ? "primary.main" : "text.disabled" }}>
                  DEMO
                </Box>
                <Box component="span" sx={{ color: "text.disabled", mx: 0.5 }}>
                  |
                </Box>
                <Box component="span" sx={{ color: source === "LIVE" ? "info.main" : "text.disabled" }}>
                  LIVE
                </Box>
              </Box>
            }
            sx={{ cursor: "pointer" }}
          />
        </Tooltip>

        <Tooltip title={muted ? "Sound muted — click to enable" : "Sound on — click to mute"}>
          <IconButton size="small" onClick={onToggleMute} sx={{ color: muted ? "text.secondary" : "primary.main" }}>
            {muted ? <VolumeOffRoundedIcon fontSize="small" /> : <VolumeUpRoundedIcon fontSize="small" />}
          </IconButton>
        </Tooltip>
      </Toolbar>
    </AppBar>
  );
}
