import { Platform } from 'react-native';
import { CareSlot, WindStrength } from '../constants/game';
import { WeatherCondition } from '../hooks/useRealtimeWeather';
import { NativeSoundBackend } from './nativeSoundBackend';

type AudioCtx = AudioContext;

export type MusicStyle = 'lofi_guitar' | 'music_box' | 'ambient_pad';

export const MUSIC_STYLE_LABELS: Record<MusicStyle, string> = {
  lofi_guitar: 'Lo-fi Guitar',
  music_box: 'Hộp nhạc',
  ambient_pad: 'Không gian',
};

/**
 * Cozy procedural Web Audio engine for Mầm Nhỏ:
 * - Soft kalimba / music-box pentatonic BGM
 * - Real-time weather ambience (drizzle, rain, thunder, wind whoosh, daytime birds, night crickets)
 * - Gentle UI & care SFX (water pour, fertilizer chime, seed plant, harvest sparkle)
 *
 * On iOS/Android native platforms, delegates to NativeSoundBackend (expo-audio).
 */
class SoundEngine {
  private nativeBackend = Platform.OS !== 'web' ? new NativeSoundBackend() : null;
  private ctx: AudioCtx | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;

  private musicEnabled = true;
  private ambienceEnabled = true;
  private musicStyle: MusicStyle = 'lofi_guitar';
  private muted = true; // Starts muted until first user tap (browser autoplay policy)

  private currentWeather: WeatherCondition = 'mild_sun';
  private currentWind: WindStrength = 'calm';
  private currentSlot: CareSlot = 'noon';

  private musicTimer: ReturnType<typeof setInterval> | null = null;
  private natureTimer: ReturnType<typeof setInterval> | null = null;
  private stepIndex = 0;

  private ensureContext(): AudioCtx | null {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;

    const ctx = new Ctor();
    const master = ctx.createGain();
    master.gain.value = 0.72;
    master.connect(ctx.destination);

    // Warm cozy music bus with subtle tape-echo / room ambience
    const musicBus = ctx.createGain();
    musicBus.gain.value = 0.85;
    const musicTone = ctx.createBiquadFilter();
    musicTone.type = 'lowpass';
    musicTone.frequency.value = 2200;

    const delay = ctx.createDelay(1.0);
    delay.delayTime.value = 0.36;
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 1100;
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.value = 0.24;
    const delayWet = ctx.createGain();
    delayWet.gain.value = 0.28;

    musicBus.connect(musicTone);
    musicTone.connect(master);
    musicTone.connect(delay);
    delay.connect(delayFilter);
    delayFilter.connect(delayFeedback);
    delayFeedback.connect(delay);
    delayFilter.connect(delayWet);
    delayWet.connect(master);

    // Create shared noise buffer (2 seconds of soft pink-ish noise)
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08;
    }

    // Rain channel
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = noiseBuffer;
    rainSrc.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1200;
    rainFilter.Q.value = 0.6;
    const rainGain = ctx.createGain();
    rainGain.gain.value = 0;
    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(master);
    rainSrc.start();

    // Wind channel
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = noiseBuffer;
    windSrc.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 340;
    windFilter.Q.value = 1.8;
    const windGain = ctx.createGain();
    windGain.gain.value = 0;
    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);
    windSrc.start();

    this.ctx = ctx;
    this.masterGain = master;
    this.musicBus = musicBus;
    this.rainFilter = rainFilter;
    this.rainGain = rainGain;
    this.windFilter = windFilter;
    this.windGain = windGain;

    this.startLoops();
    return ctx;
  }

  private startLoops() {
    if (this.musicTimer) clearInterval(this.musicTimer);
    if (this.natureTimer) clearInterval(this.natureTimer);

    // 1. Lo-fi Acoustic Guitar fingerpicking pattern: Cmaj7 -> Am7 -> Fmaj7 -> G6
    const guitarChords: number[][] = [
      [130.81, 196.0, 246.94, 329.63, 392.0], // Cmaj7
      [110.0, 164.81, 220.0, 261.63, 329.63], // Am7
      [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj7
      [196.0, 246.94, 293.66, 329.63, 392.0], // G6
    ];
    // Fingerpicking order across 8 eighth-note steps per bar
    const pickPattern = [0, 2, 3, 4, 2, 3, 4, 3];

    // 2. Music-Box Lullaby Waltz (3/4 feel, gentle high crystal notes)
    const musicBoxNotes: number[] = [
      523.25, 659.25, 783.99, 659.25, 587.33, 0,
      440.0, 523.25, 659.25, 523.25, 493.88, 0,
      349.23, 440.0, 523.25, 587.33, 659.25, 0,
      392.0, 493.88, 587.33, 523.25, 0, 0,
    ];

    // 3. Ambient Zen Pads (slow breathing lush chords every 12 steps)
    const padChords: number[][] = [
      [130.81, 196.0, 246.94, 329.63],
      [146.83, 220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63, 392.0],
      [164.81, 196.0, 246.94, 392.0],
    ];

    this.musicTimer = setInterval(() => {
      if (this.muted || !this.musicEnabled || !this.ctx || !this.musicBus) return;

      if (this.musicStyle === 'lofi_guitar') {
        const step = this.stepIndex % 32;
        const bar = Math.floor(step / 8);
        const beat = step % 8;
        const chord = guitarChords[bar];

        // Warm plucked nylon guitar string
        const noteFreq = chord[pickPattern[beat]];
        this.playGuitarPluck(noteFreq, beat === 0 ? 0.068 : 0.044, 1.35);

        // Soft lo-fi muted kick on beats 0 and 5, gentle shaker on 2 and 6
        if (beat === 0 || beat === 5) {
          this.playSoftKick();
        } else if (beat === 2 || beat === 6) {
          this.playSoftShaker();
        }
        // Subtle warm bass pad on downbeat
        if (beat === 0) {
          this.playWarmPadNote(chord[0] * 0.5, 0.025, 2.8);
        }
      } else if (this.musicStyle === 'music_box') {
        const step = this.stepIndex % musicBoxNotes.length;
        const freq = musicBoxNotes[step];
        if (freq > 0) {
          this.playMusicBoxBell(freq, 0.042, 1.8);
        }
        if (step % 6 === 0) {
          const bass = [261.63, 220.0, 174.61, 196.0][Math.floor(step / 6) % 4];
          this.playWarmPadNote(bass * 0.5, 0.024, 2.5);
        }
      } else {
        // ambient_pad: slow serene breathing chords
        if (this.stepIndex % 10 === 0) {
          const idx = Math.floor(this.stepIndex / 10) % padChords.length;
          padChords[idx].forEach((f) => {
            this.playWarmPadNote(f, 0.024, 4.6);
          });
        }
      }

      this.stepIndex++;
    }, 390);

    // Periodic ambient details: birds in sunny day, crickets at night (thunder is synced directly to visual lightning bolts)
    this.natureTimer = setInterval(() => {
      if (this.muted || !this.ambienceEnabled || !this.ctx || !this.masterGain) return;

      if (
        (this.currentWeather === 'sunny' || this.currentWeather === 'mild_sun') &&
        this.currentSlot !== 'evening' &&
        Math.random() < 0.4
      ) {
        this.playBirdChirp();
      } else if (
        this.currentSlot === 'evening' &&
        this.currentWeather !== 'rain' &&
        this.currentWeather !== 'storm' &&
        Math.random() < 0.45
      ) {
        this.playCricketPulse();
      }
    }, 3400);
  }

  private playGuitarPluck(freq: number, volume: number, duration: number) {
    if (!this.ctx || !this.musicBus) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);

    // Pluck lowpass envelope mimics warm nylon acoustic string decay
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(2200, freq * 5), t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(260, freq * 1.4), t + 0.35);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(volume, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);
    osc.start(t);
    osc.stop(t + duration + 0.05);
  }

  private playSoftKick() {
    if (!this.ctx || !this.musicBus) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.08, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);

    osc.connect(gain);
    gain.connect(this.musicBus);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  private playSoftShaker() {
    if (!this.ctx || !this.musicBus) return;
    const t = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.05);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 5200;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.018, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);
    src.start(t);
  }

  private playMusicBoxBell(freq: number, volume: number, duration: number) {
    if (!this.ctx || !this.musicBus) return;
    const t = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, t);

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 3, t);

    const g1 = this.ctx.createGain();
    g1.gain.setValueAtTime(0.0001, t);
    g1.gain.linearRampToValueAtTime(volume, t + 0.008);
    g1.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    const g2 = this.ctx.createGain();
    g2.gain.setValueAtTime(0.0001, t);
    g2.gain.linearRampToValueAtTime(volume * 0.14, t + 0.005);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);

    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(this.musicBus);
    g2.connect(this.musicBus);
    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + duration + 0.04);
    osc2.stop(t + 0.35);
  }

  private playWarmPadNote(freq: number, volume: number, duration: number) {
    if (!this.ctx || !this.musicBus) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(volume, t + 0.65);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc.connect(gain);
    gain.connect(this.musicBus);
    osc.start(t);
    osc.stop(t + duration + 0.05);
  }

  private playKalimbaNote(freq: number, volume: number, duration: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public playThunder() {
    if (this.muted || !this.ambienceEnabled) return;
    if (this.nativeBackend) {
      this.nativeBackend.playOneShot('thunder', 0.8);
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;

    // 1. Crisp distant thunder crack (audible clearly on laptop & mobile speakers)
    const crackDur = 0.45;
    const crackBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * crackDur), ctx.sampleRate);
    const crackData = crackBuf.getChannelData(0);
    for (let i = 0; i < crackData.length; i++) {
      crackData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.1));
    }
    const crackSrc = ctx.createBufferSource();
    crackSrc.buffer = crackBuf;

    const crackFilter = ctx.createBiquadFilter();
    crackFilter.type = 'bandpass';
    crackFilter.frequency.setValueAtTime(620, now);
    crackFilter.frequency.exponentialRampToValueAtTime(190, now + crackDur);
    crackFilter.Q.value = 0.9;

    const crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(0.001, now);
    crackGain.gain.linearRampToValueAtTime(0.42, now + 0.025);
    crackGain.gain.exponentialRampToValueAtTime(0.001, now + crackDur);

    crackSrc.connect(crackFilter);
    crackFilter.connect(crackGain);
    crackGain.connect(this.masterGain);
    crackSrc.start(now);

    // 2. Deep rolling thunder body with secondary echo swell
    const dur = 2.6;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      const swell = 1 + 0.45 * Math.sin(t * 7.5);
      data[i] = (Math.random() * 2 - 1) * Math.exp(-t / 0.95) * swell;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, now);
    filter.frequency.exponentialRampToValueAtTime(85, now + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.55, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
  }

  private playBirdChirp() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const base = 2100 + Math.random() * 600;
    [0, 0.14].forEach((offset) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, now + offset);
      osc.frequency.exponentialRampToValueAtTime(base * 1.28, now + offset + 0.06);
      osc.frequency.exponentialRampToValueAtTime(base * 0.95, now + offset + 0.11);

      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.linearRampToValueAtTime(0.022, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.12);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.14);
    });
  }

  private playCricketPulse() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.09;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(4100, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.009, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.07);
    }
  }

  private applyAmbienceLevels() {
    if (!this.ctx || !this.rainGain || !this.windGain || !this.rainFilter || !this.windFilter) {
      return;
    }
    const now = this.ctx.currentTime;
    const active = !this.muted && this.ambienceEnabled;

    let targetRain = 0;
    let rainFreq = 1200;
    if (active) {
      if (this.currentWeather === 'drizzle') {
        targetRain = 0.09;
        rainFreq = 1650;
      } else if (this.currentWeather === 'rain') {
        targetRain = 0.22;
        rainFreq = 1150;
      } else if (this.currentWeather === 'storm') {
        targetRain = 0.32;
        rainFreq = 950;
      }
    }

    let targetWind = 0;
    let windFreq = 320;
    if (active) {
      if (this.currentWind === 'breezy') {
        targetWind = 0.06;
        windFreq = 340;
      } else if (this.currentWind === 'strong') {
        targetWind = 0.16;
        windFreq = 440;
      } else if (this.currentWind === 'gale') {
        targetWind = 0.25;
        windFreq = 540;
      }
    }

    this.rainFilter.frequency.setTargetAtTime(rainFreq, now, 0.4);
    this.rainGain.gain.setTargetAtTime(targetRain, now, 0.4);
    this.windFilter.frequency.setTargetAtTime(windFreq, now, 0.4);
    this.windGain.gain.setTargetAtTime(targetWind, now, 0.4);
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.nativeBackend) {
      this.nativeBackend.setMuted(muted);
      return;
    }
    if (!muted) {
      this.ensureContext();
    }
    this.applyAmbienceLevels();
  }

  public setSettings(
    musicEnabled: boolean,
    ambienceEnabled: boolean,
    musicStyle: MusicStyle
  ) {
    this.musicEnabled = musicEnabled;
    this.ambienceEnabled = ambienceEnabled;
    if (this.musicStyle !== musicStyle) {
      this.musicStyle = musicStyle;
      this.stepIndex = 0;
    }
    if (this.nativeBackend) {
      this.nativeBackend.setSettings(musicEnabled, ambienceEnabled, musicStyle);
      return;
    }
    this.applyAmbienceLevels();
  }

  public updateEnvironment(
    weather: WeatherCondition,
    wind: WindStrength,
    slot: CareSlot
  ) {
    this.currentWeather = weather;
    this.currentWind = wind;
    this.currentSlot = slot;
    if (this.nativeBackend) {
      this.nativeBackend.updateEnvironment(weather, wind);
      return;
    }
    this.applyAmbienceLevels();
  }

  public playSfx(kind: 'water' | 'fertilizer' | 'plant' | 'chime') {
    if (this.muted || !this.ambienceEnabled) return;
    if (this.nativeBackend) {
      this.nativeBackend.playOneShot(kind, 0.72);
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (kind === 'water') {
      // Gentle bubbly water drops
      [0, 0.12, 0.25, 0.4, 0.56].forEach((offset, idx) => {
        const f = 520 + idx * 85 + Math.random() * 60;
        const t = ctx.currentTime + offset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.exponentialRampToValueAtTime(f * 1.45, t + 0.08);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.06, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
        osc.connect(gain);
        gain.connect(this.masterGain!);
        osc.start(t);
        osc.stop(t + 0.13);
      });
    } else if (kind === 'fertilizer') {
      // Warm ascending botanical triad
      [392, 493.88, 587.33].forEach((freq, idx) => {
        setTimeout(() => this.playKalimbaNote(freq, 0.075, 0.55), idx * 90);
      });
    } else if (kind === 'plant') {
      // Soft seed drop + sprout chime
      [329.63, 440, 523.25, 659.25].forEach((freq, idx) => {
        setTimeout(() => this.playKalimbaNote(freq, 0.07, 0.5), idx * 85);
      });
    } else {
      // Gentle UI / harvest sparkle
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        setTimeout(() => this.playKalimbaNote(freq, 0.065, 0.45), idx * 75);
      });
    }
  }
  public dispose() {
    this.nativeBackend?.dispose();
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.natureTimer) {
      clearInterval(this.natureTimer);
      this.natureTimer = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.masterGain = null;
    this.musicBus = null;
    this.rainGain = null;
    this.rainFilter = null;
    this.windGain = null;
    this.windFilter = null;
  }
}

const g = globalThis as unknown as { __mamNhoSoundEngine?: SoundEngine };
if (g.__mamNhoSoundEngine) {
  g.__mamNhoSoundEngine.dispose();
}
export const soundEngine = new SoundEngine();
g.__mamNhoSoundEngine = soundEngine;
