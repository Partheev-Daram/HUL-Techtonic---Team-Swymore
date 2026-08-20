"use client";

import { FIXTURE_LIST } from "@/lib/fixtures";
import type { PresetId } from "@/lib/types";

interface SignalInputProps {
  value: string;
  onChange: (v: string) => void;
  onRunPreset: (id: PresetId) => void;
  onRunCustom: () => void;
  disabled: boolean;
  running: boolean;
}

const presetTone: Record<PresetId, string> = {
  REXONA: "hover:border-caution/60 hover:text-caution",
  DOVE: "hover:border-signal/60 hover:text-signal",
  TRAGEDY: "hover:border-alert/60 hover:text-alert",
};

export default function SignalInput({
  value,
  onChange,
  onRunPreset,
  onRunCustom,
  disabled,
  running,
}: SignalInputProps) {
  return (
    <div className="panel px-3 py-3">
      <div className="mb-2 flex items-center gap-2">
        <span className="label text-signal">&gt; SIGNAL INPUT_</span>
      </div>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste a cultural signal, or click a preset / feed item…"
        rows={3}
        spellCheck={false}
        className="w-full resize-none rounded-sm border border-rule bg-void px-3 py-2 font-mono text-[12px] leading-relaxed text-text placeholder:text-text-ghost focus:border-signal/50 focus:outline-none"
      />

      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <span className="label mr-1 text-text-ghost">PRESET</span>
        {FIXTURE_LIST.map((f) => (
          <button
            key={f.id}
            onClick={() => onRunPreset(f.id)}
            disabled={disabled}
            className={`border border-rule bg-surface-hi px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-label text-text-dim transition-colors disabled:opacity-40 ${presetTone[f.id]}`}
          >
            {f.label}
          </button>
        ))}

        <button
          onClick={onRunCustom}
          disabled={disabled || value.trim().length === 0}
          className="ml-auto flex items-center gap-2 border border-signal/40 bg-signal/10 px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-label text-signal transition-colors hover:bg-signal/20 disabled:cursor-not-allowed disabled:border-rule disabled:bg-surface-hi disabled:text-text-ghost"
        >
          {running ? (
            <>
              <span className="inline-block h-1.5 w-1.5 animate-signal-pulse rounded-full bg-signal" />
              RUNNING
            </>
          ) : (
            <>▶ RUN PIPELINE</>
          )}
        </button>
      </div>
    </div>
  );
}
