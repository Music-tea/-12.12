// Pure Web Audio API synthesizer for zero-dependency static builds & tablet touch audio unlock

class RhythmAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public async unlock(): Promise<void> {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Ignore browser restriction errors until next user gesture
      }
    }
  }

  public getCurrentTime(): number {
    const ctx = this.ensureContext();
    return ctx ? ctx.currentTime : 0;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const bufferSize = Math.floor(ctx.sampleRate * 0.2);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  public playWoodblock(accent: 'strong' | 'medium' | 'weak' = 'weak', when?: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = when ?? ctx.currentTime;

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    const baseFreq = accent === 'strong' ? 1046.5 : accent === 'medium' ? 830.6 : 659.25;
    const peakGain = accent === 'strong' ? 0.55 : accent === 'medium' ? 0.36 : 0.24;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.88, t + 0.06);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(baseFreq * 2.1, t);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(peakGain * 0.22, t);
    osc2Gain.gain.exponentialRampToValueAtTime(0.001, t + 0.025);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(peakGain, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.095);

    osc.connect(gain);
    osc2.connect(osc2Gain);
    osc2Gain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    osc2.start(t);
    osc.stop(t + 0.11);
    osc2.stop(t + 0.05);
  }

  public playKick(accent: boolean = true, when?: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = when ?? ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(accent ? 155 : 125, t);
    osc.frequency.exponentialRampToValueAtTime(46, t + 0.12);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(accent ? 0.6 : 0.38, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    osc.stop(t + 0.2);
  }

  public playSnareClap(accent: boolean = false, when?: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = when ?? ctx.currentTime;

    // Noise layer
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(accent ? 2200 : 1700, t);
    filter.Q.setValueAtTime(1.4, t);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, t);
    noiseGain.gain.linearRampToValueAtTime(accent ? 0.42 : 0.25, t + 0.004);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    // Body snap
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(accent ? 240 : 195, t);
    osc.frequency.exponentialRampToValueAtTime(95, t + 0.06);

    oscGain.gain.setValueAtTime(accent ? 0.3 : 0.18, t);
    oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);

    noise.start(t);
    noise.stop(t + 0.13);
    osc.start(t);
    osc.stop(t + 0.08);
  }

  public playMarimba(freq: number = 523.25, durationSec: number = 0.4, accent: boolean = false, when?: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = when ?? ctx.currentTime;
    const dur = Math.max(0.12, durationSec);

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overtoneGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 4, t);

    const amp = accent ? 0.38 : 0.28;
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(amp, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    overtoneGain.gain.setValueAtTime(amp * 0.22, t);
    overtoneGain.gain.exponentialRampToValueAtTime(0.001, t + Math.min(0.08, dur * 0.3));

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    overtone.start(t);
    osc.stop(t + dur + 0.03);
    overtone.stop(t + Math.min(0.1, dur * 0.4));
  }

  public playFeedback(isCorrect: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (isCorrect) {
      this.playMarimba(523.25, 0.22, false, now); // C5
      this.playMarimba(659.25, 0.34, true, now + 0.09); // E5
    } else {
      this.playMarimba(311.13, 0.24, false, now); // Eb4
      this.playMarimba(277.18, 0.3, false, now + 0.11); // C#4
    }
  }
}

export const audioEngine = new RhythmAudioEngine();
