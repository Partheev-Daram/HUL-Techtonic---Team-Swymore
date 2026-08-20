# NEXUS — Always-On Brand Response Engine

**Project NEXT · HUL Techtonic Season 8**

NEXUS is the autonomous orchestration layer that closes the loop between Unilever's
existing **listening** engine (People Data Centre) and its **generation** engines
(Sketch Pro / Brand DNAi). It turns a raw cultural signal into brand-safe, localized,
ready-to-ship creative in seconds — with governance built into the architecture, not
bolted on. A human always makes the final call.

This is not a chatbot or a dashboard. It's a **situation room**: already awake and
watching when you arrive, occasionally flagging *this one matters*.

---

## Run locally

```bash
npm install
npm run dev
```

Open the printed URL (default `http://localhost:3000`).

**Try it in ~40 seconds:** click a preset —

| Preset | Proves | Verdict |
|---|---|---|
| **REXONA** | the case study's own World Cup moment | CAUTION · Tier 2 (IP checks) |
| **DOVE** | brand generalization + per-market creative | SAFE · Tier 1 |
| **TRAGEDY** | governance is architecture | **BLOCK at Agent 2** — no creative |

Then, on a healthy run, use **EDIT** (re-generates the creative, tags it `REVISION 2`)
and **APPROVE** (writes a timestamped decision to the audit log, sets `DISPATCHED`).

---

## Modes: DEMO vs LIVE

- **DEMO (default):** the full six-agent pipeline plays from local fixtures. No network,
  no API key. This is the insurance policy — pulling the network cable changes nothing.
- **LIVE:** the `DEMO | LIVE` toggle in the header routes each run through
  `/api/pipeline`, which calls Google Gemini server-side. **With no key present, LIVE
  silently falls back to the nearest fixture** — so it behaves identically to DEMO until
  a key is added. There is no error state to hit during a demo.

### Enabling live Gemini (optional)

1. Copy `.env.local.example` → `.env.local`
2. Add your key: `GEMINI_API_KEY=...`
3. Restart `npm run dev`, flip the header toggle to **LIVE**.

The key is read **only** server-side in [`app/api/pipeline/route.ts`](app/api/pipeline/route.ts).
It is never exposed to the client and never prefixed with `NEXT_PUBLIC_`. `.env.local`
is gitignored.

---

## Deploy to Vercel

```bash
npx vercel
```

Then in the Vercel dashboard → **Project Settings → Environment Variables**, optionally
add `GEMINI_API_KEY`, and redeploy. Confirm the public URL loads **in an incognito
window** — that's exactly how a judge will open it. (The app works fully without the key,
in DEMO mode.)

---

## Architecture

```
app/
  layout.tsx              fonts, scanline + vignette overlays
  page.tsx                the situation room (composition root, BLOCK effects)
  globals.css             design system: palette, texture, typography
  api/pipeline/route.ts   server-side Gemini call + total fixture fallback
components/                Header, SignalFeed, Seam, SignalInput, AgentGraph,
                           AgentStrip, AgentCard, GhostTimeline, AuditLog, HumanLoop
lib/
  fixtures.ts             3 hero scenarios + FEED_SIGNALS + GHOST_STAGES
  systemPrompt.ts         the NEXUS six-agent system prompt (§9)
  usePipeline.ts          the orchestration engine (sequencing, timing, BLOCK, human loop)
  types.ts  hooks.ts  audio.ts
```

**Stack:** Next.js 14 (App Router) · TypeScript (strict) · Tailwind · Framer Motion ·
Web Audio API (synthesized, no audio files).

**The six agents:** MOMENT → RELEVANCE → STRATEGY → GENERATION → GOVERNANCE → APPROVAL.
On a `BLOCK` safety verdict the pipeline halts at Agent 2: the connector severs, agents
3–5 go behind hazard stripes, and Agent 6 recommends **NO BRAND RESPONSE**.

---

## Notes

- Sound is synthesized via the Web Audio API and **muted by default** — unmute in the header.
- Respects `prefers-reduced-motion` (skips typewriter/pulses, keeps state changes instant).
- Responsive: full situation-room on desktop; graceful stacked fallback on tablet/mobile.
