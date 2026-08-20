"use client";

import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
import { useCountUp } from "@/lib/hooks";
import type { Safety } from "@/lib/types";

// Animated Fit Score: a determinate ring that fills to the score,
// with the number counting up in the centre. Colored by safety verdict.
export default function FitScore({
  score,
  safety,
  active,
  size = 96,
}: {
  score: number;
  safety: Safety;
  active: boolean;
  size?: number;
}) {
  const val = useCountUp(score, active, 1100);
  const color =
    safety === "BLOCK" ? "error" : safety === "CAUTION" ? "warning" : "primary";

  return (
    <Box sx={{ position: "relative", display: "inline-flex" }}>
      {/* track */}
      <CircularProgress
        variant="determinate"
        value={100}
        size={size}
        thickness={3.5}
        sx={{ color: "divider", position: "absolute", left: 0 }}
      />
      {/* value */}
      <CircularProgress
        variant="determinate"
        value={Math.round(val)}
        size={size}
        thickness={3.5}
        color={color}
        sx={{ strokeLinecap: "round" }}
      />
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Typography
          className="tnum"
          sx={{ fontWeight: 700, fontSize: size * 0.3, lineHeight: 1, color: `${color}.main` }}
        >
          {Math.round(val)}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.25 }}>
          / 100
        </Typography>
      </Box>
    </Box>
  );
}
