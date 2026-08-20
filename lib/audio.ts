// ============================================================
// §2.5 SOUND DESIGN — synthesized via Web Audio API, no files.
// A tiny singleton engine. Muted by default (spec: "Default: muted ON").
// ============================================================

type SoundEvent =
  | "agentStart"
  | "agentComplete"
  | "droneStart"
  | "droneStop"
  | "block"
  | "tick";

class AudioEngine {
  private ctx: AudioContext | null = null;
  private muted = true;
  private droneNodes: { osc: OscillatorNode; gain: GainNode } | null = null;

  private ensureCtx(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    // Browsers suspend the context until a user gesture; resume opportunistically.
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (m) this.stopDrone();
  }

  isMuted() {
    return this.muted;
  }

  private blip(
    freq: number,
    durMs: number,
    gainVal: number,
    type: OscillatorType = "sine",
  ) {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = 0;
    osc.connect(gain).connect(ctx.destination);
    const now = ctx.currentTime;
    const dur = durMs / 1000;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  private twoTone() {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(1600, now + 0.05);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  private blockAlarm() {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    // 3 pulses alternating 220 / 180 Hz square wave, gain 0.12
    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.16;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(i % 2 === 0 ? 220 : 180, t);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.008);
      gain.gain.setValueAtTime(0.12, t + 0.09);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.14);
    }
  }

  private startDrone() {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted || this.droneNodes) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.value = 55;
    gain.gain.value = 0.015;
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    this.droneNodes = { osc, gain };
  }

  private stopDrone() {
    if (!this.droneNodes || !this.ctx) return;
    const { osc, gain } = this.droneNodes;
    const now = this.ctx.currentTime;
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
    osc.stop(now + 0.35);
    this.droneNodes = null;
  }

  play(evt: SoundEvent) {
    switch (evt) {
      case "agentStart":
        this.blip(880, 40, 0.04, "sine");
        break;
      case "agentComplete":
        this.twoTone();
        break;
      case "droneStart":
        this.startDrone();
        break;
      case "droneStop":
        this.stopDrone();
        break;
      case "block":
        this.blockAlarm();
        break;
      case "tick":
        this.blip(2400, 18, 0.02, "sine");
        break;
    }
  }
}

// Singleton — one engine for the whole app.
export const audio = new AudioEngine();
