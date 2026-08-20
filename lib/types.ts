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
  trajectorySeries?: number[]; // optional virality curve for the sparkline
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
  label: string; // short strip label
  title: string; // full card title (matches the screenshots)
  blurb: string; // one-line description of what it outputs
  role: string; // what this engine actually does — shown on each card
}

export const AGENTS: AgentDef[] = [
  {
    index: 1,
    id: "MOMENT",
    label: "MOMENT",
    title: "Moment Characterisation",
    blurb: "Characterise the signal",
    role: "Reads the raw signal and characterises the cultural moment — its virality trajectory, velocity, and how long the response window stays open.",
  },
  {
    index: 2,
    id: "RELEVANCE",
    label: "RELEVANCE",
    title: "Brand Relevance",
    blurb: "Brand fit + safety verdict",
    role: "Matches the moment to the most relevant Unilever brand, scores fit, checks tagline alignment, and issues the safety verdict that governs everything downstream.",
  },
  {
    index: 3,
    id: "STRATEGY",
    label: "STRATEGY",
    title: "Strategy & Playbook",
    blurb: "Format, hook, markets",
    role: "Turns an approved-to-proceed moment into a plan — the content format, the message hook, and the priority markets to activate.",
  },
  {
    index: 4,
    id: "GENERATION",
    label: "GEN",
    title: "Generated Assets (Pre-Viz)",
    blurb: "Per-market creative",
    role: "Produces ready-to-post, rights-safe creative for each priority market — a localized caption and a visual brief per platform.",
  },
  {
    index: 5,
    id: "GOVERNANCE",
    label: "GOV",
    title: "Risk & Governance",
    blurb: "Risk tier + human checks",
    role: "Assigns a risk tier and lists exactly what a human must verify before anything ships — legal, brand, and rights checks.",
  },
  {
    index: 6,
    id: "APPROVAL",
    label: "APPROVAL",
    title: "Approval Gate",
    blurb: "The single decision",
    role: "Summarises the one decision a human must make. NEXUS never auto-publishes — a person always holds the final gate.",
  },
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
