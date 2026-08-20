"use client";

import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import GraphicEqRoundedIcon from "@mui/icons-material/GraphicEqRounded";

export default function SignalInputCard({
  value,
  onChange,
  onRun,
  disabled,
  running,
  elapsedMs,
}: {
  value: string;
  onChange: (v: string) => void;
  onRun: () => void;
  disabled: boolean;
  running: boolean;
  elapsedMs: number;
}) {
  return (
    <Card>
      <CardContent sx={{ pb: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
          <GraphicEqRoundedIcon fontSize="small" sx={{ color: "info.main" }} />
          <Typography variant="overline" sx={{ color: "text.secondary" }}>
            Incoming Signal
          </Typography>
          {running && (
            <Typography variant="caption" className="tnum" sx={{ ml: "auto", color: "primary.main" }}>
              ⏱ {(elapsedMs / 1000).toFixed(1)}s
            </Typography>
          )}
        </Box>

        <TextField
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste a cultural signal, pick a scenario, or click a live feed item…"
          multiline
          minRows={3}
          maxRows={6}
          fullWidth
          spellCheck={false}
          slotProps={{ input: { sx: { fontFamily: "var(--font-jetbrains-mono)", fontSize: 13, lineHeight: 1.6 } } }}
        />

        <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1.5 }}>
          <Button
            variant="contained"
            color="primary"
            onClick={onRun}
            disabled={disabled || value.trim().length === 0}
            startIcon={
              running ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <PlayArrowRoundedIcon />
              )
            }
            sx={{ px: 2.5, fontWeight: 700 }}
          >
            {running ? "Running…" : "Run 6-Agent Pipeline"}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
