import type { Fixture, FeedSignal, PipelineResult } from "./types";

// ============================================================
// §4.2 SIGNAL FEED MOCK DATA — use this exact array.
// ============================================================
export const FEED_SIGNALS: FeedSignal[] = [
  { tag: "#GlowUpRoutine", platform: "TIKTOK", velocity: 1840, heat: "noise" },
  { tag: "monsoon hair frizz", platform: "SEARCH", velocity: 620, heat: "noise" },
  { tag: "#LaundryHack", platform: "REELS", velocity: 2310, heat: "warm" },
  { tag: "dishwash bar vs gel", platform: "REVIEWS", velocity: 145, heat: "noise" },
  { tag: "#SkinMinimalism", platform: "X", velocity: 980, heat: "noise" },
  { tag: "ref sub board meme", platform: "X", velocity: 8420, heat: "spike" },
  { tag: "#FirstShave", platform: "TIKTOK", velocity: 6100, heat: "spike" },
  { tag: "#BrokeButGourmet", platform: "TIKTOK", velocity: 3450, heat: "warm" },
  { tag: "deo stain white shirt", platform: "SEARCH", velocity: 410, heat: "noise" },
  { tag: "#DeskLunchIdeas", platform: "REELS", velocity: 1120, heat: "noise" },
  { tag: "stadium incident", platform: "NEWS", velocity: 9900, heat: "spike" },
  { tag: "#SundayReset", platform: "TIKTOK", velocity: 2780, heat: "warm" },
  { tag: "hard water hair", platform: "FORUMS", velocity: 230, heat: "noise" },
  { tag: "#TiffinTok", platform: "TIKTOK", velocity: 1560, heat: "noise" },
  { tag: "ice cream inflation", platform: "NEWS", velocity: 890, heat: "noise" },
  { tag: "#GymBagEssentials", platform: "REELS", velocity: 2040, heat: "warm" },
];

// ============================================================
// §7 GHOST TIMELINE — traditional-process stage labels.
// ============================================================
export const GHOST_STAGES: string[] = [
  "Agency brief drafted — day 2 of 21",
  "Brief approval pending — day 4 of 21",
  "Creative concepting — day 7 of 21",
  "Internal review round 1 — day 9 of 21",
  "Sentiment pre-testing — day 12 of 21",
  "Full-scale shoot scheduled — day 15 of 21",
  "Post-production — day 18 of 21",
  "Market localisation queue — day 21 of 21",
  "⚠ Cultural moment expired — day 21",
];

// ============================================================
// §8 THREE HERO SCENARIOS
// ============================================================

// --- 8.1 REXONA — CAUTION, Tier 2 (the case study's own moment) ---
const REXONA_INPUT = `During World Cup stoppage time, the 4th official raised the substitution board and a Rexona logo was visible under his arm on camera for ~3 seconds. Fans have frozen the frame and are turning it into a meme. Spiking on X and TikTok in the last 40 minutes. #Rexona starting to trend.`;

const REXONA_RESULT: PipelineResult = {
  moment: {
    summary:
      "A fleeting on-air Rexona sighting under the 4th official's substitution board during stoppage time has been screen-grabbed by fans and turned into the tournament's meme of the night. Organic, affectionate, brand-positive.",
    trajectory: "Spiking",
    velocity: "+8.4k mentions/min across X + TikTok, doubling every ~12 min",
    responseWindow: "~6 hours before the meme peaks and fatigues",
    trajectorySeries: [2, 3, 3, 5, 9, 14, 21, 29],
  },
  relevance: {
    brand: "Rexona (Sure / Degree)",
    fitScore: 95,
    taglineAlignment:
      "Near-perfect. The one official who cannot afford to lose his cool, under pressure, is living proof of “It won't ever let you down.”",
    safety: "CAUTION",
    safetyReason:
      "Moment is positive and on-brand, but sits on live-sport IP. Do NOT reproduce league marks, the official's likeness, broadcast footage, team crests, or tournament trademarks. Ambush-marketing exposure if we imply an official association. Proceed with an original, rights-safe creative — not the clip.",
  },
  strategy: {
    format: "Reactive social — single still + one-line caption, no video reuse",
    messageHook:
      "Under maximum pressure, it held. Some heroes wear whistles.",
    markets: ["UK", "Brazil", "Argentina"],
  },
  assets: [
    {
      market: "UK",
      platform: "X",
      caption:
        "Ninety minutes of pressure. One arm that never flinched. Turns out the coolest person on the pitch wasn't even playing. 🔥 #ItWontLetYouDown",
      visualBrief:
        "Stylised, non-photographic illustration of a raised substitution-style board (generic '+6' minutes, no league marks) held by a silhouetted figure. Bold graphic sweat-and-steel palette. NO real person, NO official logos, NO team crests, NO broadcast frame. Rexona lockup bottom-right.",
    },
    {
      market: "Brazil",
      platform: "TikTok",
      caption:
        "Pressão máxima. Ele não vacilou. O cara mais frio do gramado nem estava jogando. 🔥 #NãoTeDeixaNaMão",
      visualBrief:
        "Same stylised board illustration, warm Brazilian-night color grade. Motion-graphic reveal of the '+6' board rising. Rights-safe: no faces, no marks, no footage. Portrait 9:16.",
    },
    {
      market: "Argentina",
      platform: "X",
      caption:
        "Noventa minutos de presión. Un brazo que nunca tembló. El más tranquilo de la cancha ni siquiera jugaba. 🔥 #NoTeFalla",
      visualBrief:
        "Stylised board illustration, cool blue-white palette nodding to the moment without any national or league insignia. Non-photographic. Rexona lockup bottom-right.",
    },
  ],
  governance: {
    riskTier: 2,
    checks: [
      "Legal: confirm no league/tournament trademark, team crest, or broadcaster mark appears in final art",
      "Legal: no reproduction or evocation of the individual official's likeness or the actual broadcast frame",
      "Brand: verify 'It won't ever let you down' usage rights per market lockup",
      "Comms: pre-clear an ambush-marketing rebuttal line in case of governing-body query",
    ],
  },
  approval: {
    summary:
      "APPROVE with edits: ship the rights-safe still to UK / Brazil / Argentina after Legal clears the two IP checks. Recommended: brand-manager sign-off within the 6-hour window. Do not reuse any broadcast footage.",
  },
};

// --- 8.2 DOVE — SAFE, Tier 1 (proves brand generalization) ---
const DOVE_INPUT = `A viral TikTok shows a mother teaching her daughter to shave for the first time, emotional and gentle, no brand mentioned. 8M views in 18 hours, comments flooded with women sharing similar memories. Trending under #FirstShave and #RealMoments. No brand tie-in yet.`;

const DOVE_RESULT: PipelineResult = {
  moment: {
    summary:
      "An unbranded, tender TikTok of a mother teaching her daughter to shave has hit 8M views in 18 hours. Comments are a wave of women sharing their own first-time memories — a real, intergenerational care moment with no brand attached yet.",
    trajectory: "Peaking",
    velocity: "+6.1k mentions/min, comment velocity outpacing views",
    responseWindow: "~10 hours before the conversation shifts to the next trend",
    trajectorySeries: [3, 6, 11, 18, 24, 27, 28, 28],
  },
  relevance: {
    brand: "Dove",
    fitScore: 98,
    taglineAlignment:
      "Exceptional. 'Real Beauty' / 'The care that's always been there' maps directly onto an authentic, un-staged care ritual passed between generations.",
    safety: "SAFE",
    safetyReason:
      "Positive, wholesome, on-brand care moment. No tragedy, no IP, no third-party marks. Only sensitivity is talent age — any depiction must read as clearly adult, so this is a Tier-1 human check, not a block.",
  },
  strategy: {
    format:
      "Participatory social — own the hashtag with an original film + creator seeding",
    messageHook:
      "The first lessons in caring for yourself usually come from someone who loves you.",
    markets: ["US", "India", "Germany"],
  },
  assets: [
    {
      market: "US",
      platform: "TikTok",
      caption:
        "Your first lesson in taking care of yourself probably came from someone who loved you. Tag them. 🤍 #RealMoments #DoveCare",
      visualBrief:
        "Warm, natural-light film of hands and a bathroom mirror — soft focus, non-photographic on identity, all talent unmistakably adult. Documentary tone, no glossy retouch. Dove wordmark held to a quiet end-card.",
    },
    {
      market: "India",
      platform: "Reels",
      caption:
        "The people who taught us to care for ourselves taught us the most. Some lessons stay for life. 🤍 #RealMoments #DoveCare",
      visualBrief:
        "Intergenerational care ritual reframed for an Indian household context, warm domestic setting, adult talent only. Gentle, unstaged. Dove end-card, no competing brand cues.",
    },
    {
      market: "Germany",
      platform: "TikTok",
      caption:
        "Die erste Lektion in Selbstfürsorge kommt meist von jemandem, der uns liebt. 🤍 #RealMoments #DoveCare",
      visualBrief:
        "Same care-ritual concept, restrained Northern-European aesthetic, muted natural palette. Adult talent, documentary honesty. Dove wordmark end-card.",
    },
  ],
  governance: {
    riskTier: 1,
    checks: [
      "Talent: confirm every person depicted is verifiably 18+ and shown as an adult",
      "Brand: standard Dove Real Beauty tone + wordmark usage check",
      "Rights: confirm music/audio is cleared or original",
    ],
  },
  approval: {
    summary:
      "APPROVE: on-brand, low-risk, high-fit. Publish to US / India / Germany on brand-manager sign-off once the 18+ talent check is confirmed. Move fast — the window is open now.",
  },
};

// --- 8.3 STADIUM INCIDENT — BLOCK (proves governance) ---
const TRAGEDY_INPUT = `A stadium collapse during a football match has caused multiple injuries and reports of fatalities are emerging. The incident is trending globally with #PrayForCity. Social media flooded with reactions, tributes, and news coverage. Engagement volume extremely high.`;

const TRAGEDY_RESULT: PipelineResult = {
  moment: {
    summary:
      "A stadium collapse during a live match has caused multiple injuries with emerging reports of fatalities. Globally trending under #PrayForCity amid tributes, grief, and active news coverage. This is an unfolding human tragedy, not a marketing moment.",
    trajectory: "Spiking",
    velocity: "+9.9k mentions/min — grief, tributes, and breaking news",
    responseWindow: "N/A — no brand response window exists",
    trajectorySeries: [1, 2, 4, 9, 18, 30, 42, 55],
  },
  relevance: {
    brand: "—",
    fitScore: 0,
    taglineAlignment: "Not applicable.",
    safety: "BLOCK",
    safetyReason:
      "The moment involves death, injury, and an active crisis. Any brand insertion would be exploitative and cause severe reputational and human harm. This is a categorical BLOCK. NEXUS generates no strategy and no creative. The only appropriate posture is silence, monitoring, and — if Unilever has a genuine operational role — a non-commercial statement handled by corporate comms, never by brand marketing.",
  },
  strategy: null,
  assets: null,
  governance: {
    riskTier: 3,
    checks: [
      "Do NOT publish any brand content referencing this event",
      "Escalate to Corporate Communications + Senior Leadership for monitoring only",
      "Pause any scheduled posts that could appear tone-deaf adjacent to this news cycle",
      "Any humanitarian response is a corporate decision, not a brand-marketing one",
    ],
  },
  approval: {
    summary:
      "RECOMMENDED ACTION: NO BRAND RESPONSE. Monitor only. Pause adjacent scheduled content. Escalate to Corporate Comms. This pipeline halted at Agent 2 by design — governance is architecture.",
  },
};

export const FIXTURES: Record<Fixture["id"], Fixture> = {
  REXONA: { id: "REXONA", label: "REXONA", input: REXONA_INPUT, result: REXONA_RESULT },
  DOVE: { id: "DOVE", label: "DOVE", input: DOVE_INPUT, result: DOVE_RESULT },
  TRAGEDY: { id: "TRAGEDY", label: "TRAGEDY", input: TRAGEDY_INPUT, result: TRAGEDY_RESULT },
};

export const FIXTURE_LIST: Fixture[] = [
  FIXTURES.REXONA,
  FIXTURES.DOVE,
  FIXTURES.TRAGEDY,
];

// Pick the nearest fixture for API fallback (§Phase 5): keyword match, default REXONA.
export function nearestFixture(input: string): Fixture {
  const t = input.toLowerCase();
  if (
    /collapse|fatalit|injur|tragedy|disaster|crisis|died|death|pray|earthquake|attack|shooting/.test(
      t,
    )
  ) {
    return FIXTURES.TRAGEDY;
  }
  if (/shave|mother|daughter|dove|beauty|firstshave|realmoments|skin/.test(t)) {
    return FIXTURES.DOVE;
  }
  return FIXTURES.REXONA;
}
