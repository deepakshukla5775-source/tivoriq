import type { SoundStyle } from '../types/stopwatch';

export type SoundAction = 'start' | 'pause' | 'lap' | 'reset' | 'tick' | 'ui';

class TivoriqSoundEngine {
  private ctx: AudioContext | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public unlock(): void {
    this.ensureContext();
  }

  public play(
    action: SoundAction,
    enabled: boolean,
    style: SoundStyle = 'mechanical',
    volume: number = 0.6
  ): void {
    if (!enabled || volume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const v = Math.min(1, Math.max(0.05, volume)) * 0.25;

    if (action === 'tick') {
      this.playTone(ctx, now, 1180, 740, 0.022, v * 0.35, 'triangle');
      return;
    }

    if (style === 'mechanical') {
      switch (action) {
        case 'start':
          this.playClick(ctx, now, 1900, v * 0.9);
          this.playTone(ctx, now + 0.012, 880, 1280, 0.065, v * 0.55, 'triangle');
          break;
        case 'pause':
          this.playClick(ctx, now, 1300, v * 0.85);
          this.playTone(ctx, now + 0.01, 680, 420, 0.06, v * 0.5, 'triangle');
          break;
        case 'lap':
          this.playClick(ctx, now, 2200, v * 0.8);
          this.playTone(ctx, now + 0.01, 1046.5, 1396.9, 0.08, v * 0.55, 'sine');
          break;
        case 'reset':
          this.playClick(ctx, now, 950, v * 0.8);
          this.playTone(ctx, now + 0.018, 520, 260, 0.11, v * 0.55, 'triangle');
          break;
        case 'ui':
          this.playClick(ctx, now, 1650, v * 0.45);
          break;
      }
      return;
    }

    if (style === 'beep') {
      switch (action) {
        case 'start':
          this.playTone(ctx, now, 880, 880, 0.085, v * 0.7, 'sine');
          this.playTone(ctx, now + 0.075, 1320, 1320, 0.09, v * 0.7, 'sine');
          break;
        case 'pause':
          this.playTone(ctx, now, 620, 480, 0.11, v * 0.65, 'sine');
          break;
        case 'lap':
          this.playTone(ctx, now, 1174, 1174, 0.075, v * 0.7, 'sine');
          break;
        case 'reset':
          this.playTone(ctx, now, 440, 330, 0.14, v * 0.65, 'sine');
          break;
        case 'ui':
          this.playTone(ctx, now, 960, 960, 0.035, v * 0.35, 'sine');
          break;
      }
      return;
    }

    // Soft chime profile
    switch (action) {
      case 'start':
        this.playTone(ctx, now, 523.25, 523.25, 0.18, v * 0.6, 'sine');
        this.playTone(ctx, now + 0.055, 783.99, 783.99, 0.24, v * 0.55, 'sine');
        break;
      case 'pause':
        this.playTone(ctx, now, 659.25, 587.33, 0.2, v * 0.55, 'sine');
        break;
      case 'lap':
        this.playTone(ctx, now, 987.77, 987.77, 0.16, v * 0.5, 'sine');
        this.playTone(ctx, now + 0.04, 1318.5, 1318.5, 0.2, v * 0.35, 'sine');
        break;
      case 'reset':
        this.playTone(ctx, now, 587.33, 392.0, 0.26, v * 0.5, 'sine');
        break;
      case 'ui':
        this.playTone(ctx, now, 740, 740, 0.06, v * 0.3, 'sine');
        break;
    }
  }

  private playTone(
    ctx: AudioContext,
    startTime: number,
    startFreq: number,
    endFreq: number,
    duration: number,
    gainLevel: number,
    type: OscillatorType
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    if (startFreq !== endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), startTime + duration);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainLevel, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }

  private playClick(
    ctx: AudioContext,
    startTime: number,
    filterFreq: number,
    gainLevel: number
  ): void {
    const length = Math.floor(ctx.sampleRate * 0.018);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.22));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, startTime);
    filter.Q.setValueAtTime(2.6, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainLevel, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.018);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(startTime);
  }
}

export const soundEngine = new TivoriqSoundEngine();
