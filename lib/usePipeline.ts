"use client";

import { useCallback, useRef, useState } from "react";
import { AGENTS } from "./types";
import type {
  AgentId,
  AgentState,
  AuditEntry,
  AuditKind,
  PipelineResult,
} from "./types";
import { FIXTURES, nearestFixture } from "./fixtures";
import type { PresetId } from "./types";
import { audio } from "./audio";
import { utcStamp } from "./hooks";

export type RunStatus =
  | "idle"
  | "running"
  | "complete"
  | "blocked"
  | "dispatched";

export type Source = "DEMO" | "LIVE";

interface PipelineState {
  status: RunStatus;
  result: PipelineResult | null;
  agentStates: Record<AgentId, AgentState>;
  activeAgent: AgentId | null;
  pulseEdge: number | null; // index of edge (0-4) currently pulsing
  severed: boolean; // BLOCK: connector 2->3 severed
  elapsedMs: number;
  audit: AuditEntry[];
  input: string;
  presetId: PresetId | null;
}

const IDLE_STATES: Record<AgentId, AgentState> = {
  MOMENT: "IDLE",
  RELEVANCE: "IDLE",
  STRATEGY: "IDLE",
  GENERATION: "IDLE",
  GOVERNANCE: "IDLE",
  APPROVAL: "IDLE",
};

const initial: PipelineState = {
  status: "idle",
  result: null,
  agentStates: { ...IDLE_STATES },
  activeAgent: null,
  pulseEdge: null,
  severed: false,
  elapsedMs: 0,
  audit: [],
  input: "",
  presetId: null,
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const rand = (min: number, max: number) => min + Math.random() * (max - min);

export function usePipeline() {
  const [state, setState] = useState<PipelineState>(initial);
  const runId = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startRef = useRef<number>(0);

  const patch = useCallback((p: Partial<PipelineState>) => {
    setState((s) => ({ ...s, ...p }));
  }, []);

  const log = useCallback((kind: AuditKind, text: string) => {
    setState((s) => ({
      ...s,
      audit: [...s.audit, { ts: utcStamp(true), kind, text }],
    }));
  }, []);

  const setAgent = useCallback((id: AgentId, st: AgentState) => {
    setState((s) => ({
      ...s,
      agentStates: { ...s.agentStates, [id]: st },
      activeAgent: st === "RUNNING" ? id : s.activeAgent,
    }));
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    startRef.current = performance.now();
    stopTimer();
    timerRef.current = setInterval(() => {
      setState((s) => ({ ...s, elapsedMs: performance.now() - startRef.current }));
    }, 50);
  }, [stopTimer]);

  // Resolve the pipeline result from DEMO fixtures or the LIVE API route.
  const resolveResult = useCallback(
    async (
      input: string,
      presetId: PresetId | null,
      source: Source,
    ): Promise<PipelineResult> => {
      if (presetId) return FIXTURES[presetId].result;
      if (source === "LIVE") {
        try {
          const res = await fetch("/api/pipeline", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ input }),
          });
          if (res.ok) {
            const data = (await res.json()) as PipelineResult;
            if (data?.moment && data?.relevance) return data;
          }
        } catch {
          /* silent — fall through to fixture (§Phase 5) */
        }
      }
      // DEMO, or LIVE failure: nearest fixture.
      return nearestFixture(input).result;
    },
    [],
  );

  const reset = useCallback(() => {
    runId.current++;
    stopTimer();
    setState({ ...initial, audit: [] });
  }, [stopTimer]);

  const run = useCallback(
    async (arg: { input: string; presetId?: PresetId | null; source: Source }) => {
      const myId = ++runId.current;
      const { input, presetId = null, source } = arg;

      // Fresh slate
      stopTimer();
      setState({
        ...initial,
        status: "running",
        input,
        presetId,
        audit: [
          {
            ts: utcStamp(true),
            kind: "info",
            text: `Signal ingested · source=${source}${presetId ? ` · preset=${presetId}` : ""}`,
          },
        ],
      });
      audio.play("droneStart");
      startTimer();

      const result = await resolveResult(input, presetId, source);
      if (myId !== runId.current) return; // superseded

      const isBlock = result.relevance.safety === "BLOCK";
      patch({ result });

      // --- Run agents sequentially ---
      for (let i = 0; i < AGENTS.length; i++) {
        if (myId !== runId.current) return;
        const agent = AGENTS[i];

        // BLOCK: the creative engines (Strategy, Generation) are halted — no
        // brand content is produced. Governance (5) and Approval (6) still run:
        // governance assigns the escalation tier + checks, approval recommends
        // no response. That escalation reasoning is the whole point of the halt.
        if (isBlock && (agent.id === "STRATEGY" || agent.id === "GENERATION")) {
          setAgent(agent.id, "HALTED");
          continue;
        }

        // Begin agent
        setAgent(agent.id, "RUNNING");
        audio.play("agentStart");
        log("agent", `Agent ${agent.index} · ${agent.id} · PROCESSING`);
        await wait(rand(700, 1150));
        if (myId !== runId.current) return;

        // Complete agent
        setAgent(agent.id, "COMPLETE");
        audio.play("agentComplete");

        // Agent 2 BLOCK verdict → the door slams (§6)
        if (agent.id === "RELEVANCE" && isBlock) {
          log("governance", `Agent 2 · RELEVANCE · safety verdict BLOCK`);
          await wait(320);
          if (myId !== runId.current) return;
          patch({ severed: true });
          audio.play("block");
          log("alert", `[GOVERNANCE] Pipeline halted at Agent 2 — safety verdict BLOCK`);
          log("governance", `Assets: none generated · riskTier=3 · action=NO BRAND RESPONSE`);
          // agents 3/4/5 already flagged HALTED as loop continues; keep going to Agent 6
        } else {
          log("agent", `Agent ${agent.index} · ${agent.id} · COMPLETE`);
        }

        // Energy pulse along the connector to the next node (skip if severed here)
        if (i < AGENTS.length - 1 && !(agent.id === "RELEVANCE" && isBlock)) {
          patch({ pulseEdge: i });
          await wait(rand(600, 1200));
          if (myId !== runId.current) return;
          patch({ pulseEdge: null });
        } else if (agent.id === "RELEVANCE" && isBlock) {
          // jump straight to Agent 6 after a beat
          await wait(rand(500, 800));
          if (myId !== runId.current) return;
        }
      }

      if (myId !== runId.current) return;
      stopTimer();
      audio.play("droneStop");

      if (isBlock) {
        patch({ status: "blocked", activeAgent: null });
        log("governance", `Awaiting human acknowledgement · Agent 6 · APPROVAL`);
      } else {
        patch({ status: "complete", activeAgent: null });
        log(
          "info",
          `Pipeline complete · ${result.relevance.brand} · fit ${result.relevance.fitScore}/100 · tier ${result.governance.riskTier}`,
        );
      }
    },
    [patch, log, setAgent, startTimer, stopTimer, resolveResult],
  );

  // ---- Human loop (§Phase 6) ----

  // EDIT: re-run Agent 4 (GENERATION) only, bumping asset revision.
  const revise = useCallback(
    async (instruction: string) => {
      const myId = ++runId.current;
      log("human", `EDIT requested · re-running Agent 4 · "${instruction.slice(0, 80)}"`);
      setAgent("GENERATION", "RUNNING");
      audio.play("agentStart");
      await wait(rand(900, 1400));
      if (myId !== runId.current) return;
      setState((s) => {
        if (!s.result || !s.result.assets) return s;
        const bumped = s.result.assets.map((a) => ({
          ...a,
          revision: (a.revision ?? 1) + 1,
          caption: a.caption,
        }));
        return {
          ...s,
          result: { ...s.result, assets: bumped },
          agentStates: { ...s.agentStates, GENERATION: "COMPLETE" },
        };
      });
      audio.play("agentComplete");
      const rev = (state.result?.assets?.[0]?.revision ?? 1) + 1;
      log("human", `Agent 4 re-generated · assets tagged REVISION ${rev}`);
    },
    [log, setAgent, state.result],
  );

  // APPROVE: write a timestamped decision + flip to DISPATCHED.
  const approve = useCallback(() => {
    const stamp = utcStamp(true);
    setState((s) => ({
      ...s,
      status: "dispatched",
      audit: [
        ...s.audit,
        {
          ts: stamp,
          kind: "human",
          text: `APPROVED by human operator · ${s.result?.relevance.brand ?? "—"} · DISPATCHED`,
        },
      ],
    }));
    audio.play("agentComplete");
  }, []);

  // ACKNOWLEDGE (BLOCK path): log the human ack, keep the halt.
  const acknowledge = useCallback(() => {
    setState((s) => ({
      ...s,
      audit: [
        ...s.audit,
        {
          ts: utcStamp(true),
          kind: "human",
          text: `ACKNOWLEDGED · no brand response · monitor-only posture confirmed`,
        },
      ],
    }));
  }, []);

  const setInputText = useCallback((input: string) => {
    setState((s) => ({ ...s, input }));
  }, []);

  return {
    state,
    run,
    reset,
    revise,
    approve,
    acknowledge,
    setInputText,
  };
}
