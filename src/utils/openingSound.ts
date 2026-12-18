export type OpeningAudioState = 'idle' | 'playing' | 'muted' | 'blocked' | 'unsupported';

interface ToneOptions {
  freq: number;
  start: number;
  duration: number;
  gain: number;
  attack?: number;
  type?: OscillatorType;
  detuneCents?: number;
  pan?: number;
  filterStart?: number;
  filterEnd?: number;
  wetSend?: number;
}

const TARGET_MASTER_GAIN = 0.68;
const IMPACT_CUE_SEC = 1.2;

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  return (
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext ||
    null
  );
}

function createHallImpulse(ctx: AudioContext, duration = 2.2, decay = 2.7): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  const preDelaySamples = Math.floor(ctx.sampleRate * 0.016);

  for (let ch = 0; ch < 2; ch += 1) {
    const data = impulse.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i += 1) {
      if (i < preDelaySamples) {
        data[i] = 0;
        continue;
      }
      const progress = (i - preDelaySamples) / Math.max(1, length - preDelaySamples);
      const env = Math.pow(1 - progress, decay);
      const white = Math.random() * 2 - 1;
      // Gentle one-pole damping so the tail feels warm like a studio hall
      lp = lp * 0.62 + white * 0.38;
      data[i] = lp * env;
    }
  }
  return impulse;
}

function createNoiseBuffer(ctx: AudioContext, duration = 2.6): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
  }
  return buffer;
}

export class OpeningSoundPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private wetBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private scheduled = false;
  private muted = false;
  private disposed = false;
  private probeTimer: number | null = null;
  private readonly startPerfMs: number;
  private readonly reducedMotion: boolean;
  private readonly onStateChange: (state: OpeningAudioState) => void;

  constructor(options: {
    startPerfMs: number;
    reducedMotion: boolean;
    onStateChange: (state: OpeningAudioState) => void;
  }) {
    this.startPerfMs = options.startPerfMs;
    this.reducedMotion = options.reducedMotion;
    this.onStateChange = options.onStateChange;
  }

  private getElapsedSec(): number {
    return Math.max(0, (performance.now() - this.startPerfMs) / 1000);
  }

  private ensureGraph(): AudioContext | null {
    if (this.disposed) return null;
    if (this.ctx) return this.ctx;

    const AudioCtx = getAudioContextConstructor();
    if (!AudioCtx) {
      this.onStateChange('unsupported');
      return null;
    }

    try {
      const ctx = new AudioCtx();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-14, ctx.currentTime);
      compressor.knee.setValueAtTime(18, ctx.currentTime);
      compressor.ratio.setValueAtTime(4, ctx.currentTime);
      compressor.attack.setValueAtTime(0.005, ctx.currentTime);
      compressor.release.setValueAtTime(0.22, ctx.currentTime);

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(this.muted ? 0.0001 : TARGET_MASTER_GAIN, ctx.currentTime);

      const dryBus = ctx.createGain();
      dryBus.gain.setValueAtTime(0.76, ctx.currentTime);

      const wetBus = ctx.createGain();
      wetBus.gain.setValueAtTime(0.46, ctx.currentTime);

      const convolver = ctx.createConvolver();
      convolver.buffer = createHallImpulse(ctx);

      dryBus.connect(compressor);
      wetBus.connect(convolver);
      convolver.connect(compressor);
      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = masterGain;
      this.dryBus = dryBus;
      this.wetBus = wetBus;
      this.noiseBuffer = createNoiseBuffer(ctx);
      return ctx;
    } catch {
      this.onStateChange('unsupported');
      return null;
    }
  }

  private clearProbeTimer(): void {
    if (this.probeTimer !== null) {
      window.clearTimeout(this.probeTimer);
      this.probeTimer = null;
    }
  }

  public tryAutoplay(): void {
    const ctx = this.ensureGraph();
    if (!ctx) return;

    if (ctx.state === 'running') {
      this.beginPlayback(ctx);
      return;
    }

    // Some browsers leave ctx.resume() pending without a user gesture; probe quickly
    this.probeTimer = window.setTimeout(() => {
      this.probeTimer = null;
      if (!this.disposed && this.ctx && this.ctx.state !== 'running' && !this.scheduled) {
        this.onStateChange('blocked');
      }
    }, 120);

    ctx
      .resume()
      .then(() => {
        this.clearProbeTimer();
        if (!this.disposed && this.ctx && this.ctx.state === 'running') {
          this.beginPlayback(this.ctx);
        } else if (!this.disposed && !this.scheduled) {
          this.onStateChange('blocked');
        }
      })
      .catch(() => {
        this.clearProbeTimer();
        if (!this.disposed && !this.scheduled) {
          this.onStateChange('blocked');
        }
      });
  }

  /**
   * Unlocks audio inside a user gesture handler.
   * Returns true if the impact chord was triggered late (caller may extend splash hold slightly).
   */
  public unlockFromGesture(): boolean {
    const ctx = this.ensureGraph();
    if (!ctx || this.disposed) return false;

    this.clearProbeTimer();
    this.muted = false;
    this.applyMasterGain(TARGET_MASTER_GAIN, 0.05);

    const late = !this.scheduled && this.getElapsedSec() >= IMPACT_CUE_SEC - 0.1;

    if (ctx.state === 'running') {
      this.beginPlayback(ctx);
      return late;
    }

    // Call resume synchronously within the gesture call stack
    ctx
      .resume()
      .then(() => {
        if (!this.disposed && this.ctx && this.ctx.state === 'running') {
          this.beginPlayback(this.ctx);
        }
      })
      .catch(() => {
        // Keep blocked state if browser still refuses
      });

    return late;
  }

  public setMuted(muted: boolean): void {
    if (this.disposed) return;
    this.muted = muted;
    this.applyMasterGain(muted ? 0.0001 : TARGET_MASTER_GAIN, 0.08);
    if (this.ctx && this.ctx.state === 'running') {
      this.onStateChange(muted ? 'muted' : 'playing');
    }
  }

  public fadeOut(durationSec = 0.45): void {
    if (this.disposed || !this.ctx || !this.masterGain) return;
    this.applyMasterGain(0.0001, durationSec);
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.clearProbeTimer();
    const ctx = this.ctx;
    this.ctx = null;
    this.masterGain = null;
    this.dryBus = null;
    this.wetBus = null;
    this.noiseBuffer = null;

    if (ctx && ctx.state !== 'closed') {
      void ctx.close().catch(() => {});
    }
  }

  private applyMasterGain(value: number, rampSec: number): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const param = this.masterGain.gain;
    param.cancelScheduledValues(now);
    param.setValueAtTime(Math.max(0.0001, param.value), now);
    param.exponentialRampToValueAtTime(Math.max(0.0001, value), now + Math.max(0.015, rampSec));
  }

  private beginPlayback(ctx: AudioContext): void {
    if (this.scheduled || this.disposed) {
      this.onStateChange(this.muted ? 'muted' : 'playing');
      return;
    }
    this.scheduled = true;
    this.onStateChange(this.muted ? 'muted' : 'playing');

    const elapsed = this.getElapsedSec();
    const now = ctx.currentTime;

    if (this.reducedMotion) {
      this.scheduleRevealImpact(ctx, now + 0.02, false);
      return;
    }

    if (elapsed >= IMPACT_CUE_SEC - 0.1) {
      // Unlocked right at or after visual logo reveal: trigger the lush reveal bloom right away
      this.scheduleRevealImpact(ctx, now + 0.02, true);
      return;
    }

    const origin = now - elapsed;

    // 1. Ignition spark ping at left tip of 'A' (0.04s)
    if (elapsed < 0.24) {
      const sparkAt = Math.max(now + 0.01, origin + 0.04);
      this.scheduleTone(ctx, {
        freq: 880,
        start: sparkAt,
        duration: 0.48,
        gain: 0.055,
        attack: 0.012,
        type: 'sine',
        pan: -0.45,
        wetSend: 0.7,
      });
      this.scheduleTone(ctx, {
        freq: 1318.51,
        start: sparkAt + 0.025,
        duration: 0.42,
        gain: 0.032,
        attack: 0.012,
        type: 'sine',
        pan: -0.32,
        wetSend: 0.85,
      });
    }

    // 2. Twin outline luminous riser (0.12s -> 1.24s)
    const riserStart = Math.max(now + 0.01, origin + 0.12);
    const riserEnd = origin + 1.24;
    if (riserEnd > riserStart + 0.08) {
      this.scheduleRiser(ctx, riserStart, riserEnd);
    }

    // 3. Logo convergence & reveal bloom (1.20s) + diagonal sheen whisper
    const impactAt = Math.max(now + 0.02, origin + IMPACT_CUE_SEC);
    this.scheduleRevealImpact(ctx, impactAt, true);
  }

  private scheduleRiser(ctx: AudioContext, start: number, end: number): void {
    if (!this.dryBus || !this.wetBus || !this.noiseBuffer) return;

    // Airy resonant noise sweep moving left -> center as twin beams trace the outline
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.3, start);
    filter.frequency.setValueAtTime(280, start);
    filter.frequency.exponentialRampToValueAtTime(2200, end);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.055, start + (end - start) * 0.55);
    gain.gain.exponentialRampToValueAtTime(0.145, end);
    gain.gain.exponentialRampToValueAtTime(0.0001, end + 0.16);

    src.connect(filter);
    filter.connect(gain);

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(-0.48, start);
      panner.pan.linearRampToValueAtTime(0.32, end);
      gain.connect(panner);
      panner.connect(this.dryBus);
      panner.connect(this.wetBus);
    } else {
      gain.connect(this.dryBus);
      gain.connect(this.wetBus);
    }

    src.start(start);
    src.stop(end + 0.18);

    // Subtle rising warm harmonic swell (D2 + A2 + D4)
    const padNotes = [
      { freq: 73.42, gain: 0.08, type: 'sine' as OscillatorType },
      { freq: 110.0, gain: 0.045, type: 'sine' as OscillatorType },
      { freq: 293.66, gain: 0.036, type: 'triangle' as OscillatorType },
    ];
    for (const note of padNotes) {
      const osc = ctx.createOscillator();
      osc.type = note.type;
      osc.frequency.setValueAtTime(note.freq, start);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(340, start);
      lp.frequency.exponentialRampToValueAtTime(1450, end);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.exponentialRampToValueAtTime(note.gain, end);
      env.gain.exponentialRampToValueAtTime(0.0001, end + 0.18);

      osc.connect(lp);
      lp.connect(env);
      env.connect(this.dryBus);
      env.connect(this.wetBus);

      osc.start(start);
      osc.stop(end + 0.2);
    }
  }

  private scheduleRevealImpact(ctx: AudioContext, at: number, includeSheen: boolean): void {
    if (!this.dryBus || !this.wetBus) return;

    // A. Warm studio sub-boom (D2 with gentle punchy pitch drop)
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(104, at);
    sub.frequency.exponentialRampToValueAtTime(73.42, at + 0.16);
    sub.frequency.exponentialRampToValueAtTime(55.0, at + 1.35);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.0001, at);
    subGain.gain.linearRampToValueAtTime(0.32, at + 0.02);
    subGain.gain.exponentialRampToValueAtTime(0.0001, at + 1.45);

    sub.connect(subGain);
    subGain.connect(this.dryBus);
    sub.start(at);
    sub.stop(at + 1.48);

    // B. Crisp airy flash burst as the white outline illuminates the full logo
    if (this.noiseBuffer) {
      const burst = ctx.createBufferSource();
      burst.buffer = this.noiseBuffer;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.setValueAtTime(0.9, at);
      lp.frequency.setValueAtTime(2100, at);
      lp.frequency.exponentialRampToValueAtTime(260, at + 0.48);

      const bGain = ctx.createGain();
      bGain.gain.setValueAtTime(0.0001, at);
      bGain.gain.linearRampToValueAtTime(0.14, at + 0.015);
      bGain.gain.exponentialRampToValueAtTime(0.0001, at + 0.52);

      burst.connect(lp);
      lp.connect(bGain);
      bGain.connect(this.dryBus);
      bGain.connect(this.wetBus);
      burst.start(at);
      burst.stop(at + 0.55);
    }

    // C. Lush, uplifting Dmaj9 studio chord (soft staggered acoustic-electric bloom)
    const chord: Array<{
      freq: number;
      delay: number;
      gain: number;
      pan: number;
      dur: number;
      type: OscillatorType;
    }> = [
      { freq: 146.83, delay: 0.0, gain: 0.095, pan: -0.34, dur: 1.85, type: 'triangle' }, // D3
      { freq: 220.0, delay: 0.018, gain: 0.088, pan: 0.28, dur: 1.85, type: 'triangle' }, // A3
      { freq: 293.66, delay: 0.036, gain: 0.082, pan: -0.18, dur: 1.9, type: 'triangle' }, // D4
      { freq: 369.99, delay: 0.056, gain: 0.082, pan: 0.2, dur: 1.95, type: 'sine' }, // F#4
      { freq: 329.63, delay: 0.072, gain: 0.052, pan: -0.4, dur: 1.8, type: 'sine' }, // E4
      { freq: 440.0, delay: 0.09, gain: 0.064, pan: 0.38, dur: 1.95, type: 'sine' }, // A4
      { freq: 554.37, delay: 0.11, gain: 0.04, pan: -0.24, dur: 1.85, type: 'sine' }, // C#5
      { freq: 587.33, delay: 0.128, gain: 0.048, pan: 0.14, dur: 2.0, type: 'sine' }, // D5
    ];

    for (const voice of chord) {
      this.scheduleTone(ctx, {
        freq: voice.freq,
        start: at + voice.delay,
        duration: voice.dur,
        gain: voice.gain,
        attack: 0.032,
        type: voice.type,
        detuneCents: 4.5,
        pan: voice.pan,
        filterStart: 2700,
        filterEnd: 880,
        wetSend: 0.65,
      });
    }

    // D. Delicate crystalline white-light chime sparkle (A5 -> D6 -> F#6)
    const chimes = [
      { freq: 880.0, delay: 0.035, gain: 0.048, pan: -0.24, dur: 0.95 },
      { freq: 1174.66, delay: 0.085, gain: 0.044, pan: 0.24, dur: 1.05 },
      { freq: 1479.98, delay: 0.135, gain: 0.026, pan: 0.04, dur: 1.05 },
    ];
    for (const chime of chimes) {
      this.scheduleTone(ctx, {
        freq: chime.freq,
        start: at + chime.delay,
        duration: chime.dur,
        gain: chime.gain,
        attack: 0.012,
        type: 'sine',
        pan: chime.pan,
        wetSend: 0.9,
      });
    }

    // E. Feather-light diagonal sheen shimmer sweep across the opened logo (at + 0.36s)
    if (includeSheen && this.noiseBuffer) {
      const sStart = at + 0.36;
      const sEnd = sStart + 0.78;
      const sheen = ctx.createBufferSource();
      sheen.buffer = this.noiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.setValueAtTime(3.6, sStart);
      bp.frequency.setValueAtTime(1600, sStart);
      bp.frequency.exponentialRampToValueAtTime(4200, sEnd);

      const sGain = ctx.createGain();
      sGain.gain.setValueAtTime(0.0001, sStart);
      sGain.gain.exponentialRampToValueAtTime(0.042, sStart + 0.26);
      sGain.gain.exponentialRampToValueAtTime(0.0001, sEnd);

      sheen.connect(bp);
      bp.connect(sGain);

      if (typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(-0.45, sStart);
        panner.pan.linearRampToValueAtTime(0.45, sEnd);
        sGain.connect(panner);
        panner.connect(this.wetBus);
      } else {
        sGain.connect(this.wetBus);
      }

      sheen.start(sStart);
      sheen.stop(sEnd + 0.05);
    }
  }

  private scheduleTone(ctx: AudioContext, opts: ToneOptions): void {
    if (!this.dryBus || !this.wetBus) return;
    const {
      freq,
      start,
      duration,
      gain,
      attack = 0.02,
      type = 'sine',
      detuneCents = 0,
      pan = 0,
      filterStart,
      filterEnd,
      wetSend = 0.5,
    } = opts;

    const end = start + duration;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(gain, start + Math.min(attack, duration * 0.4));
    env.gain.exponentialRampToValueAtTime(0.0001, end);

    let inputNode: AudioNode = env;
    if (filterStart && filterEnd) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(filterStart, start);
      lp.frequency.exponentialRampToValueAtTime(filterEnd, end);
      lp.connect(env);
      inputNode = lp;
    }

    const detunes = detuneCents > 0 ? [-detuneCents, detuneCents] : [0];
    const perOscScale = detunes.length > 1 ? 0.58 : 1;
    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(perOscScale, start);
    oscGain.connect(inputNode);

    for (const detune of detunes) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (detune !== 0) osc.detune.setValueAtTime(detune, start);
      osc.connect(oscGain);
      osc.start(start);
      osc.stop(end + 0.04);
    }

    let outNode: AudioNode = env;
    if (pan !== 0 && typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(pan, start);
      env.connect(panner);
      outNode = panner;
    }

    outNode.connect(this.dryBus);

    if (wetSend > 0) {
      const send = ctx.createGain();
      send.gain.setValueAtTime(wetSend, start);
      outNode.connect(send);
      send.connect(this.wetBus);
    }
  }
}
