type SoundKind =
  | 'collect'
  | 'jump'
  | 'dash'
  | 'trap'
  | 'taubah'
  | 'win'
  | 'puzzle'
  | 'boost'
  | 'ui';

class GameSoundSynth {
  private ctx: AudioContext | null = null;
  private sfxOn = true;
  private musicOn = false;
  private musicTimer: number | null = null;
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

  public configure(sfx: boolean, music: boolean): void {
    this.sfxOn = sfx;
    if (music !== this.musicOn) {
      this.musicOn = music;
      if (music) {
        this.startAmbient();
      } else {
        this.stopAmbient();
      }
    }
  }

  public play(kind: SoundKind): void {
    if (!this.sfxOn) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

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
      gain.gain.linearRampToValueAtTime(gainLevel, now + delay + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + duration + 0.02);
    };

    switch (kind) {
      case 'collect':
        tone(587.33, 880, 0.14, 'triangle', 0.09, 0);
        tone(880, 1174.66, 0.16, 'sine', 0.07, 0.06);
        break;
      case 'jump':
        tone(220, 460, 0.18, 'sine', 0.07, 0);
        break;
      case 'dash':
        tone(340, 260, 0.09, 'triangle', 0.06, 0);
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
      case 'puzzle':
        tone(523.25, 523.25, 0.15, 'triangle', 0.08, 0);
        tone(659.25, 659.25, 0.18, 'triangle', 0.08, 0.08);
        break;
      case 'win':
        tone(523.25, 523.25, 0.16, 'triangle', 0.09, 0);
        tone(659.25, 659.25, 0.16, 'triangle', 0.09, 0.1);
        tone(783.99, 1046.5, 0.35, 'sine', 0.09, 0.2);
        break;
      case 'ui':
        tone(520, 620, 0.07, 'sine', 0.045, 0);
        break;
    }
  }

  public startAmbient(): void {
    if (this.musicTimer !== null || typeof window === 'undefined') return;
    // Calm modal Hijaz-inspired gentle harmonic arp (low volume, non-intrusive)
    const notes = [293.66, 349.23, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63];
    this.musicTimer = window.setInterval(() => {
      if (!this.musicOn) return;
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
      gain.gain.linearRampToValueAtTime(0.022, now + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.6);
    }, 1450);
  }

  public stopAmbient(): void {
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
    } else if (this.musicOn || this.sfxOn) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
    }
  }

  public unlock(): void {
    this.ensureContext();
    if (this.musicOn) {
      this.startAmbient();
    }
  }
}

export const gameSynth = new GameSoundSynth();
