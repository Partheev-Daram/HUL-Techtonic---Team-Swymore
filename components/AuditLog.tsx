"use client";

import { useEffect, useRef, useState } from "react";
import type { AuditEntry, AuditKind } from "@/lib/types";

const kindColor: Record<AuditKind, string> = {
  info: "var(--text-dim)",
  agent: "var(--trace)",
  governance: "var(--caution)",
  human: "var(--signal)",
  alert: "var(--alert)",
};

const kindTag: Record<AuditKind, string> = {
  info: "SYS",
  agent: "AGT",
  governance: "GOV",
  human: "HUM",
  alert: "!!!",
};

export default function AuditLog({ entries }: { entries: AuditEntry[] }) {
  const [open, setOpen] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries, open]);

  return (
    <div className="panel">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-2 text-left"
      >
        <span className="label text-text-dim">
          Audit Log{" "}
          <span className="text-text-ghost">
            · {entries.length} {entries.length === 1 ? "entry" : "entries"}
          </span>
        </span>
        <span className="label text-text-ghost">{open ? "▾ HIDE" : "▸ SHOW"}</span>
      </button>

      {open && (
        <div
          ref={scrollRef}
          className="max-h-[112px] overflow-y-auto border-t border-rule px-4 py-2"
        >
          {entries.length === 0 ? (
            <p className="telemetry text-[11px] text-text-ghost">
              awaiting first signal…
            </p>
          ) : (
            <div className="space-y-0.5">
              {entries.map((e, i) => (
                <div key={i} className="flex gap-2 telemetry text-[11px] leading-relaxed">
                  <span className="shrink-0 text-text-ghost tabular-nums tnum">{e.ts}</span>
                  <span className="shrink-0 font-bold" style={{ color: kindColor[e.kind] }}>
                    {kindTag[e.kind]}
                  </span>
                  <span style={{ color: e.kind === "alert" ? "var(--alert)" : "var(--text)" }}>
                    {e.text}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
