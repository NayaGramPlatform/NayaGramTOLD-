import { CharacterProfile, LocaleLang } from '../types';

export interface VoicePlaybackState {
  speaking: boolean;
  characterId: string | null;
  subtitle: string;
  lipLevel: number;
}

class CharacterVoiceEngine {
  private ctx: AudioContext | null = null;
  private lipLevel = 0;
  private speechTimer: number | null = null;
  private pulseInterval: number | null = null;
  private listeners = new Set<(state: VoicePlaybackState) => void>();
  private state: VoicePlaybackState = {
    speaking: false,
    characterId: null,
    subtitle: '',
    lipLevel: 0,
  };

  public subscribe(fn: (state: VoicePlaybackState) => void): () => void {
    this.listeners.add(fn);
    fn(this.state);
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    for (const fn of this.listeners) {
      fn({ ...this.state });
    }
  }

  public getLipSyncWeight(): number {
    return this.lipLevel;
  }

  private ensureAudioContext(): AudioContext | null {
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

  private playHarmonicVoiceCue(profile: CharacterProfile, volume: number): void {
    const ctx = this.ensureAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const base = profile.voice.baseFreq;
    const syllables = [1.0, 1.12, 1.06, 1.18, 0.96];

    syllables.forEach((mult, idx) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = profile.voice.timbre;
      osc.frequency.setValueAtTime(base * mult, now + idx * 0.11);
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(base * 2.4, now + idx * 0.11);
      filter.Q.value = 2.2;

      const peak = Math.max(0.01, Math.min(0.11, volume * 0.09));
      gain.gain.setValueAtTime(0.0001, now + idx * 0.11);
      gain.gain.linearRampToValueAtTime(peak, now + idx * 0.11 + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.12);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.14);
    });
  }

  public stop(): void {
    if (this.speechTimer !== null) {
      window.clearTimeout(this.speechTimer);
      this.speechTimer = null;
    }
    if (this.pulseInterval !== null) {
      window.clearInterval(this.pulseInterval);
      this.pulseInterval = null;
    }
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore synthesis availability restriction
    }
    this.lipLevel = 0;
    this.state = {
      speaking: false,
      characterId: null,
      subtitle: '',
      lipLevel: 0,
    };
    this.emit();
  }

  public speak(
    profile: CharacterProfile,
    text: string,
    options: { enabled: boolean; volume: number; lang: LocaleLang }
  ): void {
    this.stop();
    if (!text) return;

    this.state = {
      speaking: true,
      characterId: profile.id,
      subtitle: text,
      lipLevel: 0.5,
    };
    this.emit();

    const startTime = performance.now();
    this.pulseInterval = window.setInterval(() => {
      const t = (performance.now() - startTime) * 0.015;
      this.lipLevel = Math.max(0.12, Math.abs(Math.sin(t) * Math.cos(t * 0.63)));
      this.state.lipLevel = this.lipLevel;
    }, 55);

    if (!options.enabled || options.volume <= 0.01) {
      this.speechTimer = window.setTimeout(() => this.stop(), 2400);
      return;
    }

    // Play character's recognizable harmonic voice cue
    this.playHarmonicVoiceCue(profile, options.volume);

    // Attempt Web Speech API synthesis if voices are available on device/browser
    let usedSpeechApi = false;
    try {
      if (
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        typeof SpeechSynthesisUtterance !== 'undefined'
      ) {
        const utter = new SpeechSynthesisUtterance(text);
        utter.pitch = profile.voice.pitch;
        utter.rate = profile.voice.rate;
        utter.volume = Math.max(0, Math.min(1, options.volume));
        utter.lang = options.lang === 'bn' ? 'bn-BD' : 'en-US';
        utter.onend = () => this.stop();
        utter.onerror = () => this.stop();
        window.speechSynthesis.speak(utter);
        usedSpeechApi = true;
      }
    } catch {
      usedSpeechApi = false;
    }

    const fallbackDuration = Math.min(5200, Math.max(2200, text.length * 48));
    this.speechTimer = window.setTimeout(() => {
      if (!usedSpeechApi || this.state.speaking) {
        this.stop();
      }
    }, fallbackDuration);
  }
}

export const characterVoice = new CharacterVoiceEngine();
