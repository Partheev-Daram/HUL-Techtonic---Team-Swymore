// ============================================================
// NEXUS — shared types. The PipelineResult mirrors the Gemini
// output schema in §9 of the build spec exactly.
// ============================================================

export type Trajectory = "Emerging" | "Spiking" | "Peaking" | "Fading";
export type Safety = "SAFE" | "CAUTION" | "BLOCK";
export type RiskTier = 1 | 2 | 3;

export interface Moment {
  summary: string;
  trajectory: Trajectory;
  velocity: string;
  responseWindow: string;
}

export interface Relevance {
  brand: string;
  fitScore: number; // 0-100
  taglineAlignment: string;
  safety: Safety;
  safetyReason: string;
}

export interface Strategy {
  format: string;
  messageHook: string;
  markets: string[];
}

export interface Asset {
  market: string;
  platform: string;
  caption: string;
  visualBrief: string;
  revision?: number; // set to 2+ when regenerated via the human EDIT loop
}

export interface Governance {
  riskTier: RiskTier;
  checks: string[];
}

export interface Approval {
  summary: string;
}

// The full six-agent result. strategy + assets are null on a BLOCK halt.
export interface PipelineResult {
  moment: Moment;
  relevance: Relevance;
  strategy: Strategy | null;
  assets: Asset[] | null;
  governance: Governance;
  approval: Approval;
}

// ------------------------------------------------------------
// Agent orchestration model (client-side execution sequence)
// ------------------------------------------------------------

export type AgentId =
  | "MOMENT"
  | "RELEVANCE"
  | "STRATEGY"
  | "GENERATION"
  | "GOVERNANCE"
  | "APPROVAL";

export type AgentState = "IDLE" | "RUNNING" | "COMPLETE" | "HALTED";

export interface AgentDef {
  index: number; // 1-6
  id: AgentId;
  label: string;
  blurb: string; // one-line description of what it outputs
}

export const AGENTS: AgentDef[] = [
  { index: 1, id: "MOMENT", label: "MOMENT", blurb: "Characterise the signal" },
  { index: 2, id: "RELEVANCE", label: "RELEVANCE", blurb: "Brand fit + safety verdict" },
  { index: 3, id: "STRATEGY", label: "STRATEGY", blurb: "Format, hook, markets" },
  { index: 4, id: "GENERATION", label: "GEN", blurb: "Per-market creative" },
  { index: 5, id: "GOVERNANCE", label: "GOV", blurb: "Risk tier + human checks" },
  { index: 6, id: "APPROVAL", label: "APPROVAL", blurb: "The single decision" },
];

// ------------------------------------------------------------
// Signal feed (idle-state left rail)
// ------------------------------------------------------------

export type Heat = "noise" | "warm" | "spike";

export interface FeedSignal {
  tag: string;
  platform: string;
  velocity: number;
  heat: Heat;
}

// A live row in the scrolling rail carries a unique key + jittered velocity.
export interface LiveSignal extends FeedSignal {
  key: string;
  liveVelocity: number;
  spark: number[];
}

// ------------------------------------------------------------
// Fixtures + presets
// ------------------------------------------------------------

export type PresetId = "REXONA" | "DOVE" | "TRAGEDY";

export interface Fixture {
  id: PresetId;
  label: string;
  input: string;
  result: PipelineResult;
}

// ------------------------------------------------------------
// Audit log
// ------------------------------------------------------------

export type AuditKind = "info" | "agent" | "governance" | "human" | "alert";

export interface AuditEntry {
  ts: string; // UTC HH:MM:SS.mmm
  kind: AuditKind;
  text: string;
}
