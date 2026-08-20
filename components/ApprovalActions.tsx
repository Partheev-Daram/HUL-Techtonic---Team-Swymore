"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Collapse from "@mui/material/Collapse";
import Typography from "@mui/material/Typography";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import AutorenewRoundedIcon from "@mui/icons-material/AutorenewRounded";
import RocketLaunchRoundedIcon from "@mui/icons-material/RocketLaunchRounded";
import type { RunStatus } from "@/lib/usePipeline";

// §Phase 6 human loop — APPROVE / EDIT / REJECT, with the inline
// re-brief field that re-runs engine 4 only.
export default function ApprovalActions({
  status,
  onApprove,
  onReject,
  onRevise,
}: {
  status: RunStatus;
  onApprove: () => void;
  onReject: () => void;
  onRevise: (instruction: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [instruction, setInstruction] = useState("");

  if (status === "dispatched") {
    return (
      <Box
        sx={{
          mt: 2,
          display: "flex",
          alignItems: "center",
          gap: 1,
          border: "1px solid",
          borderColor: "primary.main",
          bgcolor: "rgba(0,229,160,0.1)",
          px: 2,
          py: 1.25,
          borderRadius: 1,
        }}
      >
        <RocketLaunchRoundedIcon fontSize="small" sx={{ color: "primary.main" }} />
        <Typography variant="overline" sx={{ color: "primary.main" }}>
          Dispatched · decision logged to audit
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ mt: 2 }}>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
        <Button variant="contained" color="primary" startIcon={<CheckRoundedIcon />} onClick={onApprove}>
          Approve
        </Button>
        <Button variant="outlined" color="warning" startIcon={<EditRoundedIcon />} onClick={() => setEditing((e) => !e)}>
          Edit
        </Button>
        <Button variant="outlined" color="inherit" startIcon={<CloseRoundedIcon />} onClick={onReject} sx={{ color: "text.secondary", borderColor: "divider" }}>
          Reject
        </Button>
      </Box>

      <Collapse in={editing}>
        <Box sx={{ mt: 1.5, p: 1.5, border: "1px solid", borderColor: "warning.main", borderRadius: 1, bgcolor: "rgba(255,176,32,0.05)" }}>
          <Typography variant="overline" sx={{ color: "warning.main" }}>
            Re-brief engine 4 · Generation
          </Typography>
          <TextField
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            placeholder="e.g. warmer tone, drop the emoji, lead with the tagline…"
            multiline
            minRows={2}
            fullWidth
            size="small"
            sx={{ mt: 1 }}
            slotProps={{ input: { sx: { fontFamily: "var(--font-jetbrains-mono)", fontSize: 12 } } }}
          />
          <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
            <Button
              size="small"
              variant="outlined"
              color="warning"
              startIcon={<AutorenewRoundedIcon />}
              onClick={() => {
                onRevise(instruction || "Refine tone and tighten copy");
                setEditing(false);
                setInstruction("");
              }}
            >
              Re-generate
            </Button>
          </Box>
        </Box>
      </Collapse>
    </Box>
  );
}
