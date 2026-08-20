import { NextResponse } from "next/server";
import { NEXUS_SYSTEM_PROMPT } from "@/lib/systemPrompt";
import { nearestFixture } from "@/lib/fixtures";
import type { PipelineResult, Safety } from "@/lib/types";

// Server-side only. The key is read from process.env and never shipped to the
// client. With no key present, this route silently serves the nearest fixture —
// so LIVE is visually identical to DEMO. This is the §Phase-5 insurance policy.

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MODEL = "gemini-2.0-flash";
const ENDPOINT = (key: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${key}`;

// Minimal structural validation — enough to trust the shape before rendering.
function isValid(x: unknown): x is PipelineResult {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  const m = o.moment as Record<string, unknown> | undefined;
  const r = o.relevance as Record<string, unknown> | undefined;
  const g = o.governance as Record<string, unknown> | undefined;
  const a = o.approval as Record<string, unknown> | undefined;
  if (!m || typeof m.summary !== "string" || typeof m.trajectory !== "string") return false;
  if (!r || typeof r.brand !== "string" || typeof r.fitScore !== "number") return false;
  const safety = r.safety as Safety;
  if (safety !== "SAFE" && safety !== "CAUTION" && safety !== "BLOCK") return false;
  if (!g || typeof g.riskTier !== "number") return false;
  if (!a || typeof a.summary !== "string") return false;
  return true;
}

export async function POST(req: Request) {
  let input = "";
  try {
    const body = await req.json();
    input = typeof body?.input === "string" ? body.input : "";
  } catch {
    /* ignore — falls through to fixture */
  }

  const key = process.env.GEMINI_API_KEY;

  // No key → nearest fixture (LIVE ≡ DEMO). Never an error screen.
  if (!key) {
    return NextResponse.json(nearestFixture(input).result, {
      headers: { "x-nexus-source": "fixture-nokey" },
    });
  }

  try {
    const res = await fetch(ENDPOINT(key), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: NEXUS_SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: input }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.6,
        },
      }),
      // guard against a hung upstream during a live demo
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) throw new Error(`gemini ${res.status}`);
    const data = await res.json();
    const text: string | undefined =
      data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error("empty completion");

    const parsed = JSON.parse(text);
    if (!isValid(parsed)) throw new Error("schema mismatch");

    // Enforce the HALT invariant even if the model forgets it.
    if (parsed.relevance.safety === "BLOCK") {
      parsed.strategy = null;
      parsed.assets = null;
      parsed.governance.riskTier = 3;
    }

    return NextResponse.json(parsed, {
      headers: { "x-nexus-source": "gemini" },
    });
  } catch {
    // Any failure — network, parse, schema — falls back silently.
    return NextResponse.json(nearestFixture(input).result, {
      headers: { "x-nexus-source": "fixture-fallback" },
    });
  }
}
