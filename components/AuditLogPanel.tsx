"use client";

import { useEffect, useRef } from "react";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import type { AuditEntry, AuditKind } from "@/lib/types";

const kindColor: Record<AuditKind, string> = {
  info: "text.secondary",
  agent: "info.main",
  governance: "warning.main",
  human: "primary.main",
  alert: "error.main",
};
const kindTag: Record<AuditKind, string> = {
  info: "SYS",
  agent: "AGT",
  governance: "GOV",
  human: "HUM",
  alert: "!!!",
};

export default function AuditLogPanel({ entries }: { entries: AuditEntry[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [entries]);

  return (
    <Accordion defaultExpanded disableGutters sx={{ bgcolor: "background.paper", border: "1px solid", borderColor: "divider", "&:before": { display: "none" } }}>
      <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />} sx={{ minHeight: 44 }}>
        <Typography variant="overline" color="text.secondary">
          Audit Log{" "}
          <Box component="span" sx={{ color: "text.disabled" }}>
            · {entries.length} {entries.length === 1 ? "entry" : "entries"}
          </Box>
        </Typography>
      </AccordionSummary>
      <AccordionDetails sx={{ pt: 0 }}>
        <Box ref={ref} sx={{ maxHeight: 150, overflowY: "auto", fontFamily: "var(--font-jetbrains-mono)", fontSize: 11.5 }}>
          {entries.length === 0 ? (
            <Typography sx={{ color: "text.disabled", fontFamily: "inherit", fontSize: 11.5 }}>awaiting first signal…</Typography>
          ) : (
            entries.map((e, i) => (
              <Box key={i} sx={{ display: "flex", gap: 1, py: 0.25, lineHeight: 1.6 }}>
                <Box component="span" className="tnum" sx={{ color: "text.disabled", flexShrink: 0 }}>{e.ts}</Box>
                <Box component="span" sx={{ color: kindColor[e.kind], fontWeight: 700, flexShrink: 0 }}>{kindTag[e.kind]}</Box>
                <Box component="span" sx={{ color: e.kind === "alert" ? "error.main" : "text.primary" }}>{e.text}</Box>
              </Box>
            ))
          )}
        </Box>
      </AccordionDetails>
    </Accordion>
  );
}
