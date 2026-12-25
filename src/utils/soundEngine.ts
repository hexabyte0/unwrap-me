// Pure Web Audio API festive chime & New Year's celebration synthesizer

class FestiveSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') {
      return null;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    startOffsetSec: number,
    durationSec: number,
    peakGain: number,
    type: OscillatorType = 'sine',
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffsetSec;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();
    const harmonicGain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    // Subtle bell-like octave overtone
    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    harmonicGain.gain.setValueAtTime(0.0001, now);
    harmonicGain.gain.exponentialRampToValueAtTime(peakGain * 0.22, now + 0.015);
    harmonicGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec * 0.55);

    osc.connect(gain);
    harmonic.connect(harmonicGain);
    gain.connect(ctx.destination);
    harmonicGain.connect(ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + durationSec + 0.05);
    harmonic.stop(now + durationSec + 0.05);
  }

  private playNoiseBurst(
    startOffsetSec: number,
    durationSec: number,
    peakGain: number,
    filterFreq: number,
    filterType: BiquadFilterType = 'bandpass',
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const sampleCount = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.38));
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, ctx.currentTime + startOffsetSec);
    filter.Q.setValueAtTime(1.4, ctx.currentTime + startOffsetSec);

    const gain = ctx.createGain();
    const now = ctx.currentTime + startOffsetSec;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    source.start(now);
    source.stop(now + durationSec + 0.04);
  }

  public playRibbonUntie(): void {
    this.playTone(523.25, 0, 0.55, 0.065);
    this.playTone(659.25, 0.08, 0.65, 0.06);
    this.playTone(783.99, 0.16, 0.85, 0.055);
  }

  public playBulbClick(stepIndex: number): void {
    const scale = [392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5];
    const freq = scale[stepIndex % scale.length];
    this.playTone(freq, 0, 0.72, 0.055);
  }

  public playGlobeShake(): void {
    const notes = [880, 1046.5, 1174.66, 1318.51, 1567.98];
    notes.forEach((n, idx) => {
      this.playTone(n, idx * 0.055, 0.5, 0.032);
    });
  }

  public playSnowGust(): void {
    this.playTone(783.99, 0, 0.45, 0.035);
    this.playTone(1046.5, 0.07, 0.55, 0.032);
    this.playTone(1318.51, 0.15, 0.7, 0.028);
  }

  public playFireworkBurst(stepIndex: number): void {
    const ctx = this.getContext();
    if (!ctx) return;

    // Gentle ascending rocket shimmer
    const now = ctx.currentTime;
    const sweep = ctx.createOscillator();
    const sweepGain = ctx.createGain();
    sweep.type = 'sine';
    sweep.frequency.setValueAtTime(340 + stepIndex * 50, now);
    sweep.frequency.exponentialRampToValueAtTime(980 + stepIndex * 80, now + 0.22);
    sweepGain.gain.setValueAtTime(0.0001, now);
    sweepGain.gain.exponentialRampToValueAtTime(0.032, now + 0.05);
    sweepGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    sweep.connect(sweepGain);
    sweepGain.connect(ctx.destination);
    sweep.start(now);
    sweep.stop(now + 0.26);

    // Warm muffled pop + golden crackle sparkle
    this.playNoiseBurst(0.22, 0.34, 0.09, 280, 'lowpass');
    this.playNoiseBurst(0.26, 0.55, 0.045, 3200, 'highpass');

    const sparkleNotes = [783.99, 1046.5, 1318.51, 1567.98];
    sparkleNotes.forEach((freq, idx) => {
      this.playTone(freq, 0.24 + idx * 0.05, 0.65, 0.032);
    });
  }

  public playCorkPop(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    // Crisp upward pitch pop
    const now = ctx.currentTime;
    const popOsc = ctx.createOscillator();
    const popGain = ctx.createGain();
    popOsc.type = 'sine';
    popOsc.frequency.setValueAtTime(175, now);
    popOsc.frequency.exponentialRampToValueAtTime(640, now + 0.075);
    popGain.gain.setValueAtTime(0.0001, now);
    popGain.gain.exponentialRampToValueAtTime(0.11, now + 0.012);
    popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    popOsc.connect(popGain);
    popGain.connect(ctx.destination);
    popOsc.start(now);
    popOsc.stop(now + 0.13);

    // Effervescent fizz + champagne clink chord
    this.playNoiseBurst(0.06, 0.72, 0.04, 4200, 'highpass');
    this.playTone(1174.66, 0.12, 0.9, 0.045);
    this.playTone(1567.98, 0.17, 1.0, 0.04);
  }

  public playClockChime(isMidnight: boolean): void {
    if (isMidnight) {
      // Celebratory midnight tower chord + shimmer
      this.playTone(261.63, 0, 1.8, 0.07, 'triangle');
      this.playTone(523.25, 0.04, 1.6, 0.06);
      this.playTone(659.25, 0.12, 1.5, 0.055);
      this.playTone(783.99, 0.2, 1.5, 0.055);
      this.playTone(1046.5, 0.3, 1.7, 0.06);
    } else {
      // Single resonant brass clock tick/chime
      this.playTone(440, 0, 0.75, 0.055, 'triangle');
      this.playTone(880, 0.01, 0.55, 0.03);
    }
  }

  public playRevealFanfare(): void {
    const arpeggio = [
      { f: 523.25, t: 0.0, d: 1.1, g: 0.06 },
      { f: 659.25, t: 0.11, d: 1.1, g: 0.055 },
      { f: 783.99, t: 0.22, d: 1.2, g: 0.055 },
      { f: 987.77, t: 0.34, d: 1.25, g: 0.05 },
      { f: 1174.66, t: 0.46, d: 1.4, g: 0.048 },
      { f: 1046.5, t: 0.62, d: 1.7, g: 0.058 },
    ];
    arpeggio.forEach((note) => {
      this.playTone(note.f, note.t, note.d, note.g);
    });
  }
}

export const soundEngine = new FestiveSoundEngine();
