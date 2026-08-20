"use client";

import { useUtcClock } from "@/lib/hooks";
import type { Source } from "@/lib/usePipeline";

interface HeaderProps {
  source: Source;
  onToggleSource: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

export default function Header({
  source,
  onToggleSource,
  muted,
  onToggleMute,
}: HeaderProps) {
  const clock = useUtcClock();

  return (
    <header className="panel flex items-center justify-between gap-4 px-4 py-2.5 border-x-0 border-t-0">
      {/* Left: identity */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-signal opacity-60 animate-ping" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
          </span>
          <span className="display text-[15px] font-bold text-text tracking-display">
            NEXUS
          </span>
        </div>
        <span className="hidden sm:inline label text-text-dim truncate">
          Always-On Brand Response Engine
        </span>
      </div>

      {/* Right: status + controls */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div className="hidden md:flex items-center gap-1.5 label">
          <span className="text-signal">◉</span>
          <span className="text-text-dim">SYS.STAT:</span>
          <span className="text-signal">ONLINE</span>
        </div>

        <div className="telemetry text-[12px] text-text tabular-nums tnum">
          <span className="text-text-ghost">UTC</span> {clock}
        </div>

        {/* DEMO | LIVE toggle */}
        <button
          onClick={onToggleSource}
          className="group flex items-center gap-1 border border-rule bg-surface-hi px-2 py-1 text-[10px] font-mono uppercase tracking-label transition-colors hover:border-signal/50"
          title="Toggle data source. LIVE calls the pipeline API; with no key it falls back to fixtures — identical output."
          aria-label={`Data source: ${source}. Click to toggle.`}
        >
          <span className={source === "DEMO" ? "text-signal" : "text-text-ghost"}>
            DEMO
          </span>
          <span className="text-text-ghost">|</span>
          <span className={source === "LIVE" ? "text-trace" : "text-text-ghost"}>
            LIVE
          </span>
        </button>

        {/* Mute toggle — default ON */}
        <button
          onClick={onToggleMute}
          className="flex h-[26px] w-[26px] items-center justify-center border border-rule bg-surface-hi text-[13px] transition-colors hover:border-signal/50"
          title={muted ? "Sound muted — click to enable" : "Sound on — click to mute"}
          aria-label={muted ? "Unmute" : "Mute"}
          aria-pressed={!muted}
        >
          <span className={muted ? "text-text-dim" : "text-signal"}>
            {muted ? "🔇" : "🔊"}
          </span>
        </button>
      </div>
    </header>
  );
}
