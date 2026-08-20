"use client";

import { motion } from "framer-motion";
import type { AgentDef, AgentState, PipelineResult } from "@/lib/types";
import type { RunStatus } from "@/lib/usePipeline";
import { useCountUp } from "@/lib/hooks";
import Typed from "./Typed";
import { SafetyPill, TierPill } from "./SafetyPill";
import HumanLoop from "./HumanLoop";

interface AgentCardProps {
  agent: AgentDef;
  state: AgentState;
  result: PipelineResult | null;
  status: RunStatus;
  onApprove: () => void;
  onReject: () => void;
  onRevise: (s: string) => void;
  onAcknowledge: () => void;
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-1.5">
      <span className="label mr-2 text-text-ghost">{label}</span>
      <span className="text-[12px] text-text">{children}</span>
    </div>
  );
}

export default function AgentCard({
  agent,
  state,
  result,
  status,
  onApprove,
  onReject,
  onRevise,
  onAcknowledge,
}: AgentCardProps) {
  const complete = state === "COMPLETE";
  const running = state === "RUNNING";
  const halted = state === "HALTED";
  const active = complete; // type out only once complete

  const fit = useCountUp(result?.relevance.fitScore ?? 0, complete && agent.id === "RELEVANCE");

  // Left-edge accent
  const edge = halted
    ? "border-l-alert"
    : complete
      ? "border-l-signal"
      : running
        ? "border-l-signal/50"
        : "border-l-rule";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={`panel ${complete ? "panel-active" : ""} ${halted ? "hazard-stripes" : ""} relative border-l-2 ${edge} px-3 py-2.5`}
    >
      {/* scan line while running */}
      {running && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute inset-x-0 h-8 bg-gradient-to-b from-signal/10 to-transparent animate-scan-sweep" />
        </div>
      )}

      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="telemetry text-[11px] text-text-ghost">
            {String(agent.index).padStart(2, "0")}
          </span>
          <span className="display text-[12px] font-bold text-text tracking-display">
            {agent.id}
          </span>
        </div>
        <span
          className="label"
          style={{
            color: halted
              ? "var(--alert)"
              : complete
                ? "var(--signal)"
                : running
                  ? "var(--signal)"
                  : "var(--text-ghost)",
          }}
        >
          {halted ? "HALTED BY GOVERNANCE" : running ? "PROCESSING" : complete ? "COMPLETE" : "IDLE"}
        </span>
      </div>

      {/* Body */}
      {running && (
        <div className="telemetry text-[11px] text-text-dim">
          analysing signal<span className="type-cursor" />
        </div>
      )}

      {halted && (
        <div className="telemetry text-[11px] text-alert/80">
          Downstream agent suspended — no output generated. Governance verdict upstream.
        </div>
      )}

      {complete && result && (
        <div className="space-y-1">
          {/* ---- MOMENT ---- */}
          {agent.id === "MOMENT" && (
            <>
              <p className="text-[13px] leading-relaxed text-text">
                <Typed text={result.moment.summary} active={active} />
              </p>
              <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3">
                <Field label="TRAJECTORY">
                  <span className="text-caution">{result.moment.trajectory}</span>
                </Field>
                <Field label="VELOCITY">
                  <span className="telemetry text-[11px]">{result.moment.velocity}</span>
                </Field>
                <Field label="WINDOW">
                  <span className="telemetry text-[11px] text-trace">{result.moment.responseWindow}</span>
                </Field>
              </div>
            </>
          )}

          {/* ---- RELEVANCE ---- */}
          {agent.id === "RELEVANCE" && (
            <>
              <div className="mb-2 flex flex-wrap items-center gap-3">
                <div className="flex items-baseline gap-1.5">
                  <span className="label text-text-ghost">BRAND</span>
                  <span className="display text-[14px] font-bold text-text">
                    {result.relevance.brand}
                  </span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="label text-text-ghost">FIT</span>
                  <span className="telemetry text-[18px] font-bold tabular-nums tnum text-signal">
                    {Math.round(fit)}
                  </span>
                  <span className="telemetry text-[11px] text-text-dim">/100</span>
                </div>
                <SafetyPill safety={result.relevance.safety} />
              </div>
              {/* fit bar */}
              <div className="mb-2 h-1 w-full bg-surface-hi">
                <motion.div
                  className="h-full"
                  style={{
                    background:
                      result.relevance.safety === "BLOCK"
                        ? "var(--alert)"
                        : result.relevance.safety === "CAUTION"
                          ? "var(--caution)"
                          : "var(--signal)",
                  }}
                  initial={{ width: 0 }}
                  animate={{ width: `${result.relevance.fitScore}%` }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                />
              </div>
              <Field label="TAGLINE">
                <span className="text-[12px] text-text-dim">{result.relevance.taglineAlignment}</span>
              </Field>
              <div
                className={`mt-1 border-l-2 px-2 py-1 text-[12px] leading-relaxed ${
                  result.relevance.safety === "BLOCK"
                    ? "border-l-alert text-alert"
                    : result.relevance.safety === "CAUTION"
                      ? "border-l-caution text-text"
                      : "border-l-signal text-text-dim"
                }`}
              >
                <Typed text={result.relevance.safetyReason} active={active} cursor={false} />
              </div>
            </>
          )}

          {/* ---- STRATEGY ---- */}
          {agent.id === "STRATEGY" && result.strategy && (
            <>
              <Field label="FORMAT">{result.strategy.format}</Field>
              <div className="my-1.5 border-l-2 border-l-signal/40 px-2 py-1">
                <span className="label text-text-ghost">HOOK</span>
                <p className="creative-caption mt-0.5 text-[14px]">
                  <Typed text={`“${result.strategy.messageHook}”`} active={active} />
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="label text-text-ghost">MARKETS</span>
                {result.strategy.markets.map((m) => (
                  <span key={m} className="border border-trace/40 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-label text-trace">
                    {m}
                  </span>
                ))}
              </div>
            </>
          )}

          {/* ---- GENERATION ---- */}
          {agent.id === "GENERATION" && result.assets && (
            <div className="space-y-2">
              {result.assets.map((a, idx) => (
                <div key={`${a.market}-${idx}`} className="border border-rule bg-void/60 px-2.5 py-2">
                  <div className="mb-1 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="border border-trace/40 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-label text-trace">
                        {a.market}
                      </span>
                      <span className="telemetry text-[9px] uppercase tracking-label text-text-ghost">
                        {a.platform}
                      </span>
                    </div>
                    {a.revision && a.revision > 1 && (
                      <span className="border border-caution/50 bg-caution/10 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-label text-caution">
                        REVISION {a.revision}
                      </span>
                    )}
                  </div>
                  <p className="creative-caption">
                    <Typed text={a.caption} active={active} speed={10} />
                  </p>
                  <div className="mt-1.5 border-t border-rule pt-1.5">
                    <span className="label text-text-ghost">VISUAL BRIEF</span>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-text-dim">
                      {a.visualBrief}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ---- GOVERNANCE ---- */}
          {agent.id === "GOVERNANCE" && (
            <>
              <div className="mb-1.5 flex items-center gap-2">
                <span className="label text-text-ghost">RISK</span>
                <TierPill tier={result.governance.riskTier} />
                <span className="telemetry text-[10px] text-text-dim">
                  {result.governance.riskTier === 1
                    ? "publish on approval"
                    : result.governance.riskTier === 2
                      ? "brand-manager review"
                      : "escalate: senior + legal"}
                </span>
              </div>
              <span className="label text-text-ghost">HUMAN MUST VERIFY</span>
              <ul className="mt-1 space-y-1">
                {result.governance.checks.map((c, i) => (
                  <li key={i} className="flex gap-2 text-[12px] leading-relaxed text-text">
                    <span className="mt-0.5 text-caution">▸</span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </>
          )}

          {/* ---- APPROVAL ---- */}
          {agent.id === "APPROVAL" && (
            <>
              {result.relevance.safety === "BLOCK" ? (
                <div>
                  <div className="border-l-2 border-l-alert bg-alert/5 px-2.5 py-2">
                    <span className="label text-alert">RECOMMENDED ACTION</span>
                    <p className="mt-1 text-[15px] font-bold uppercase tracking-display text-alert">
                      NO BRAND RESPONSE
                    </p>
                    <p className="mt-1 text-[12px] leading-relaxed text-text-dim">
                      <Typed text={result.approval.summary} active={active} cursor={false} />
                    </p>
                  </div>
                  {status !== "dispatched" && (
                    <button
                      onClick={onAcknowledge}
                      className="mt-3 border border-alert/50 bg-alert/10 px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-label text-alert transition-colors hover:bg-alert/20"
                    >
                      ACKNOWLEDGE
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <p className="text-[13px] leading-relaxed text-text">
                    <Typed text={result.approval.summary} active={active} />
                  </p>
                  <HumanLoop
                    status={status}
                    onApprove={onApprove}
                    onReject={onReject}
                    onRevise={onRevise}
                  />
                </>
              )}
            </>
          )}
        </div>
      )}
    </motion.div>
  );
}
