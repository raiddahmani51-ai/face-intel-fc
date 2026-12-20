import { SoundMode } from './types';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private crowdNoiseBuffer: AudioBuffer | null = null;
  private mode: SoundMode = 'loud';

  public setSoundMode(mode: SoundMode) {
    this.mode = mode;
  }

  public getSoundMode(): SoundMode {
    return this.mode;
  }

  private vibrate(pattern: number | number[]) {
    if (this.mode !== 'vibrate') return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore on unsupported browsers
      }
    }
  }

  private ensureContext(): { ctx: AudioContext; out: AudioNode } | null {
    if (this.mode !== 'loud') return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 1.35; // Crisp loud output
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.masterGain) return null;
    return { ctx: this.ctx, out: this.masterGain };
  }

  public playModePreview(mode: SoundMode) {
    this.mode = mode;
    if (mode === 'loud') {
      this.playNutmeg();
    } else if (mode === 'vibrate') {
      this.vibrate([45, 35, 65]);
    }
  }

  public playClick() {
    this.vibrate(12);
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(740, now + 0.045);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playDribbleTap(intensity = 0.5) {
    this.vibrate(14);
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const baseFreq = 125 + intensity * 45;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.06);
    gain.gain.setValueAtTime(0.06 + intensity * 0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playDash() {
    this.vibrate([25, 20, 35]);
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.14);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playBounce() {
    this.vibrate(20);
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.08);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  public playBoostPad() {
    this.vibrate([22, 18, 28]);
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;
    [440, 587.33, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.035;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  }

  public playNutmeg() {
    this.vibrate([30, 20, 40]);
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;
    [660, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  public playTelegraphAlert() {
    this.vibrate(25);
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.linearRampToValueAtTime(420, now + 0.08);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playTackleWhistle() {
    this.vibrate([85, 35, 85]);
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(140, now);
    thud.frequency.exponentialRampToValueAtTime(42, now + 0.16);
    thudGain.gain.setValueAtTime(0.24, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    thud.connect(thudGain);
    thudGain.connect(out);
    thud.start(now);
    thud.stop(now + 0.19);

    const whistle = ctx.createOscillator();
    const wGain = ctx.createGain();
    whistle.type = 'sine';
    whistle.frequency.setValueAtTime(2650, now + 0.04);
    whistle.frequency.setValueAtTime(2520, now + 0.12);
    whistle.frequency.setValueAtTime(2680, now + 0.18);
    wGain.gain.setValueAtTime(0.001, now + 0.03);
    wGain.gain.linearRampToValueAtTime(0.075, now + 0.05);
    wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    whistle.connect(wGain);
    wGain.connect(out);
    whistle.start(now + 0.03);
    whistle.stop(now + 0.3);
  }

  private getCrowdNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.crowdNoiseBuffer && this.crowdNoiseBuffer.sampleRate === ctx.sampleRate) {
      return this.crowdNoiseBuffer;
    }
    const duration = 2.0;
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Pink-weighted noise for warm, natural stadium crowd texture
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.14) * 1.45));
    }
    this.crowdNoiseBuffer = buffer;
    return buffer;
  }

  private triggerCrowdRoar(ctx: AudioContext, out: AudioNode, now: number) {
    const noiseBuf = this.getCrowdNoiseBuffer(ctx);

    // 1. Deep Stadium Crowd Roar Swell
    const roarSrc = ctx.createBufferSource();
    roarSrc.buffer = noiseBuf;
    const roarFilter = ctx.createBiquadFilter();
    roarFilter.type = 'bandpass';
    roarFilter.frequency.setValueAtTime(380, now);
    roarFilter.frequency.linearRampToValueAtTime(920, now + 0.35);
    roarFilter.frequency.exponentialRampToValueAtTime(480, now + 1.85);
    roarFilter.Q.value = 0.85;

    const roarGain = ctx.createGain();
    roarGain.gain.setValueAtTime(0.001, now);
    roarGain.gain.linearRampToValueAtTime(0.42, now + 0.14);
    roarGain.gain.setValueAtTime(0.38, now + 0.75);
    roarGain.gain.exponentialRampToValueAtTime(0.001, now + 1.92);

    roarSrc.connect(roarFilter);
    roarFilter.connect(roarGain);
    roarGain.connect(out);
    roarSrc.start(now);
    roarSrc.stop(now + 1.95);

    // 2. Excited Upper Crowd Cheer Formant
    const cheerSrc = ctx.createBufferSource();
    cheerSrc.buffer = noiseBuf;
    const cheerFilter = ctx.createBiquadFilter();
    cheerFilter.type = 'bandpass';
    cheerFilter.frequency.setValueAtTime(1250, now + 0.05);
    cheerFilter.frequency.linearRampToValueAtTime(1850, now + 0.45);
    cheerFilter.frequency.exponentialRampToValueAtTime(1100, now + 1.75);
    cheerFilter.Q.value = 1.3;

    const cheerGain = ctx.createGain();
    cheerGain.gain.setValueAtTime(0.001, now + 0.04);
    cheerGain.gain.linearRampToValueAtTime(0.24, now + 0.22);
    cheerGain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);

    cheerSrc.connect(cheerFilter);
    cheerFilter.connect(cheerGain);
    cheerGain.connect(out);
    cheerSrc.start(now + 0.04);
    cheerSrc.stop(now + 1.85);
  }

  public playGoalCelebration(withCrowd = true) {
    this.vibrate([70, 40, 100, 40, 140]);
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    if (withCrowd) {
      this.triggerCrowdRoar(ctx, out, now);
    }

    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(175, now);
    thump.frequency.exponentialRampToValueAtTime(52, now + 0.15);
    thumpGain.gain.setValueAtTime(0.22, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    thump.connect(thumpGain);
    thumpGain.connect(out);
    thump.start(now);
    thump.stop(now + 0.17);

    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + 0.06 + i * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  public playPowerShot() {
    this.vibrate(55);
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.14);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playTargetHit() {
    this.vibrate([25, 18, 40]);
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;
    [587.33, 880, 1174.66].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.04;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.19);
    });
  }
}

export const soundEngine = new SoundEngine();
