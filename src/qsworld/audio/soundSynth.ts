type SoundKind =
  | 'collect'
  | 'jump'
  | 'land'
  | 'footstep'
  | 'dash'
  | 'trap'
  | 'taubah'
  | 'shrine'
  | 'checkpoint'
  | 'win'
  | 'puzzle'
  | 'boost'
  | 'windlift'
  | 'ui';

class GameSoundSynth {
  private ctx: AudioContext | null = null;
  private sfxOn = true;
  private musicOn = false;
  private ambientOn = false;
  private sfxVol = 0.85;
  private musicVol = 0.65;
  private musicTimer: number | null = null;
  private ambientSource: AudioBufferSourceNode | null = null;
  private ambientGain: GainNode | null = null;
  private stepIdx = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public configure(
    sfx: boolean,
    music: boolean,
    options?: { ambient?: boolean; sfxVolume?: number; musicVolume?: number }
  ): void {
    this.sfxOn = sfx;
    if (typeof options?.sfxVolume === 'number') {
      this.sfxVol = Math.max(0, Math.min(1, options.sfxVolume));
    }
    if (typeof options?.musicVolume === 'number') {
      this.musicVol = Math.max(0, Math.min(1, options.musicVolume));
    }
    const nextAmbient = options?.ambient ?? music;

    if (music !== this.musicOn) {
      this.musicOn = music;
      if (music) {
        this.startMusicLoop();
      } else {
        this.stopMusicLoop();
      }
    }

    if (nextAmbient !== this.ambientOn) {
      this.ambientOn = nextAmbient;
      if (nextAmbient) {
        this.startNatureBed();
      } else {
        this.stopNatureBed();
      }
    } else if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(
        this.ambientOn ? 0.028 * this.musicVol : 0.0001,
        this.ctx.currentTime,
        0.15
      );
    }
  }

  public play(kind: SoundKind): void {
    if (!this.sfxOn || this.sfxVol <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const master = this.sfxVol;

    const tone = (
      freqStart: number,
      freqEnd: number,
      duration: number,
      type: OscillatorType = 'sine',
      gainLevel = 0.09,
      delay = 0
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now + delay);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + delay + duration);
      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.linearRampToValueAtTime(gainLevel * master, now + delay + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + duration + 0.02);
    };

    switch (kind) {
      case 'collect':
        tone(587.33, 880, 0.14, 'triangle', 0.09, 0);
        tone(880, 1174.66, 0.18, 'sine', 0.07, 0.06);
        break;
      case 'jump':
        tone(210, 440, 0.16, 'sine', 0.075, 0);
        break;
      case 'land':
        tone(125, 58, 0.11, 'triangle', 0.07, 0);
        break;
      case 'footstep':
        tone(145, 78, 0.055, 'sine', 0.032, 0);
        break;
      case 'dash':
        tone(340, 260, 0.09, 'triangle', 0.06, 0);
        break;
      case 'windlift':
        tone(280, 720, 0.36, 'sine', 0.065, 0);
        tone(420, 960, 0.32, 'triangle', 0.045, 0.05);
        break;
      case 'boost':
        tone(320, 740, 0.25, 'sawtooth', 0.05, 0);
        tone(480, 960, 0.28, 'triangle', 0.06, 0.04);
        break;
      case 'trap':
        tone(210, 95, 0.26, 'sawtooth', 0.08, 0);
        break;
      case 'taubah':
        tone(392, 523.25, 0.18, 'sine', 0.08, 0);
        tone(523.25, 659.25, 0.22, 'sine', 0.08, 0.1);
        break;
      case 'shrine':
        tone(392, 392, 0.24, 'triangle', 0.08, 0);
        tone(523.25, 523.25, 0.28, 'sine', 0.08, 0.09);
        tone(659.25, 783.99, 0.42, 'sine', 0.085, 0.18);
        break;
      case 'checkpoint':
        tone(440, 554.37, 0.16, 'triangle', 0.075, 0);
        tone(659.25, 880, 0.24, 'sine', 0.07, 0.08);
        break;
      case 'puzzle':
        tone(523.25, 523.25, 0.15, 'triangle', 0.08, 0);
        tone(659.25, 659.25, 0.18, 'triangle', 0.08, 0.08);
        break;
      case 'win':
        tone(523.25, 523.25, 0.18, 'triangle', 0.09, 0);
        tone(659.25, 659.25, 0.18, 'triangle', 0.09, 0.1);
        tone(783.99, 1046.5, 0.42, 'sine', 0.1, 0.2);
        break;
      case 'ui':
        tone(520, 620, 0.07, 'sine', 0.045, 0);
        break;
    }
  }

  private startNatureBed(): void {
    const ctx = this.ctx;
    if (!ctx || this.ambientSource || typeof window === 'undefined') return;
    try {
      const length = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        // Soft brownian breeze / distant waterfall shimmer
        lastOut = (lastOut + 0.025 * white) / 1.025;
        data[i] = lastOut * 2.2;
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 520;

      const gain = ctx.createGain();
      gain.gain.value = 0.026 * this.musicVol;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();

      this.ambientSource = src;
      this.ambientGain = gain;
    } catch {
      // Ignore audio stream errors
    }
  }

  private stopNatureBed(): void {
    if (this.ambientSource) {
      try {
        this.ambientSource.stop();
        this.ambientSource.disconnect();
      } catch {
        // Ignore stop errors
      }
      this.ambientSource = null;
    }
    if (this.ambientGain) {
      try {
        this.ambientGain.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      this.ambientGain = null;
    }
  }

  public startAmbient(): void {
    this.startMusicLoop();
    if (this.ambientOn) this.startNatureBed();
  }

  private startMusicLoop(): void {
    if (this.musicTimer !== null || typeof window === 'undefined') return;
    // Serene Astrava modal harmonic exploration motif (low-fatigue acoustic synth)
    const notes = [293.66, 349.23, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63];
    this.musicTimer = window.setInterval(() => {
      if (!this.musicOn || this.musicVol <= 0.01) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;
      const freq = notes[this.stepIdx % notes.length];
      this.stepIdx++;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.025 * this.musicVol, now + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.6);
    }, 1450);
  }

  public stopAmbient(): void {
    this.stopMusicLoop();
    this.stopNatureBed();
  }

  private stopMusicLoop(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public setBackgroundPaused(paused: boolean): void {
    if (!this.ctx) return;
    if (paused) {
      if (this.ctx.state === 'running') {
        void this.ctx.suspend().catch(() => {});
      }
    } else if (this.musicOn || this.sfxOn || this.ambientOn) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
    }
  }

  public unlock(): void {
    this.ensureContext();
    if (this.musicOn) {
      this.startMusicLoop();
    }
    if (this.ambientOn) {
      this.startNatureBed();
    }
  }
}

export const gameSynth = new GameSoundSynth();
