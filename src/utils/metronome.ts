class MetronomeEngine {
  private audioCtx: AudioContext | null = null;
  private timerId: number | null = null;
  private isRunning = false;
  private bpm = 120;
  private beatCount = 0;
  private onBeatCallback: ((beat: number) => void) | null = null;

  private ensureContext(): AudioContext {
    if (!this.audioCtx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioCtx();
    }
    if (this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  private playClick(isAccent: boolean): void {
    const ctx = this.ensureContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isAccent ? 1050 : 780, now);

    gain.gain.setValueAtTime(isAccent ? 0.32 : 0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.05);
  }

  public start(bpm: number, onBeat?: (beat: number) => void): void {
    this.stop();
    this.bpm = Math.max(40, Math.min(240, bpm));
    this.onBeatCallback = onBeat ?? null;
    this.isRunning = true;
    this.beatCount = 0;

    const tick = () => {
      if (!this.isRunning) return;
      const beatInBar = (this.beatCount % 4) + 1;
      this.playClick(beatInBar === 1);
      if (this.onBeatCallback) {
        this.onBeatCallback(beatInBar);
      }
      this.beatCount += 1;
    };

    tick();
    const intervalMs = (60 / this.bpm) * 1000;
    this.timerId = window.setInterval(tick, intervalMs);
  }

  public updateBpm(bpm: number): void {
    const clamped = Math.max(40, Math.min(240, bpm));
    if (this.isRunning && clamped !== this.bpm) {
      const cb = this.onBeatCallback ?? undefined;
      this.start(clamped, cb);
    } else {
      this.bpm = clamped;
    }
  }

  public stop(): void {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    this.isRunning = false;
    this.beatCount = 0;
  }

  public getIsRunning(): boolean {
    return this.isRunning;
  }
}

export const metronome = new MetronomeEngine();
