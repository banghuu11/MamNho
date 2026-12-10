import { Platform } from 'react-native';
import { CareSlot, WindStrength } from '../constants/game';
import { WeatherCondition } from '../hooks/useRealtimeWeather';
import { NativeSoundBackend } from './nativeSoundBackend';

type AudioCtx = AudioContext;

export type MusicStyle =
  | 'warm_piano'
  | 'kalimba_garden'
  | 'harp_breeze'
  | 'rhodes_cafe'
  | 'music_box'
  | 'ambient_pad';

export const MUSIC_STYLE_LABELS: Record<MusicStyle, string> = {
  warm_piano: 'Piano ấm áp',
  kalimba_garden: 'Kalimba',
  harp_breeze: 'Đàn hạc',
  rhodes_cafe: 'Jazz quán quen',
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
  private musicStyle: MusicStyle = 'warm_piano';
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

    // 1. Warm Felt Piano (cozy Ghibli-inspired progression: Cmaj9 -> Am9 -> Fmaj9 -> G6)
    const pianoLeftChords: number[][] = [
      [130.81, 196.0, 246.94, 293.66], // Cmaj9
      [110.0, 164.81, 220.0, 246.94],  // Am9
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 329.63], // G6
    ];
    // Lyrical right-hand melody across 32 steps (0 = gentle breathing rest)
    const pianoRightMelody: number[] = [
      523.25, 0, 659.25, 587.33, 523.25, 0, 392.0, 0,
      440.0, 0, 523.25, 493.88, 392.0, 0, 329.63, 0,
      349.23, 0, 440.0, 523.25, 587.33, 0, 523.25, 0,
      493.88, 0, 587.33, 523.25, 392.0, 0, 0, 0,
    ];

    // 2. Kalimba Garden (bright woody pentatonic thumb-piano)
    const kalimbaScale: number[] = [
      392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33,
      523.25, 0, 587.33, 659.25, 523.25, 440.0, 392.0, 0,
      329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 523.25, 0,
      440.0, 392.0, 523.25, 587.33, 523.25, 0, 392.0, 0,
    ];

    // 3. Harp Breeze (flowing dreamy arpeggios)
    const harpArps: number[][] = [
      [261.63, 329.63, 392.0, 493.88, 523.25, 659.25, 523.25, 392.0], // Cmaj7
      [220.0, 261.63, 329.63, 392.0, 440.0, 523.25, 440.0, 329.63],   // Am7
      [174.61, 220.0, 261.63, 329.63, 349.23, 440.0, 349.23, 261.63], // Fmaj7
      [196.0, 246.94, 293.66, 392.0, 493.88, 587.33, 493.88, 392.0],  // G6
    ];

    // 4. Rhodes Cafe (warm jazz 7th/9th electric piano chords)
    const rhodesChords: number[][] = [
      [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj9
      [164.81, 196.0, 246.94, 293.66, 392.0], // Em7
      [146.83, 174.61, 220.0, 261.63, 329.63], // Dm9
      [130.81, 164.81, 196.0, 246.94, 293.66], // Cmaj9
    ];

    // 5. Music-Box Lullaby Waltz (3/4 feel, gentle high crystal notes)
    const musicBoxNotes: number[] = [
      523.25, 659.25, 783.99, 659.25, 587.33, 0,
      440.0, 523.25, 659.25, 523.25, 493.88, 0,
      349.23, 440.0, 523.25, 587.33, 659.25, 0,
      392.0, 493.88, 587.33, 523.25, 0, 0,
    ];

    // 6. Ambient Zen Pads (slow breathing lush chords)
    const padChords: number[][] = [
      [130.81, 196.0, 246.94, 329.63],
      [146.83, 220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63, 392.0],
      [164.81, 196.0, 246.94, 392.0],
    ];

    this.musicTimer = setInterval(() => {
      if (this.muted || !this.musicEnabled || !this.ctx || !this.musicBus) return;

      if (this.musicStyle === 'warm_piano') {
        const step = this.stepIndex % 32;
        const bar = Math.floor(step / 8);
        const beat = step % 8;
        const chord = pianoLeftChords[bar];

        // Soft rolled left-hand chord on downbeat
        if (beat === 0) {
          chord.forEach((f, idx) => {
            setTimeout(() => {
              if (!this.muted && this.musicEnabled) {
                this.playWarmPianoNote(f, idx === 0 ? 0.05 : 0.032, 2.9);
              }
            }, idx * 55);
          });
        } else if (beat === 4) {
          this.playWarmPianoNote(chord[1], 0.026, 1.8);
        } else if (beat === 6) {
          this.playWarmPianoNote(chord[2], 0.022, 1.6);
        }

        const melFreq = pianoRightMelody[step];
        if (melFreq > 0) {
          this.playWarmPianoNote(melFreq, beat === 0 ? 0.052 : 0.044, 2.1);
        }
      } else if (this.musicStyle === 'kalimba_garden') {
        const step = this.stepIndex % kalimbaScale.length;
        const freq = kalimbaScale[step];
        if (freq > 0) {
          this.playKalimbaNote(freq, 0.055, 0.85);
        }
        if (step % 8 === 0) {
          const bass = [130.81, 110.0, 174.61, 196.0][Math.floor(step / 8) % 4];
          this.playWarmPadNote(bass, 0.022, 2.4);
        }
      } else if (this.musicStyle === 'harp_breeze') {
        const step = this.stepIndex % 32;
        const bar = Math.floor(step / 8);
        const beat = step % 8;
        const freq = harpArps[bar][beat];
        this.playHarpNote(freq, beat === 0 ? 0.055 : 0.038, 2.2);
        if (beat === 0) {
          this.playWarmPadNote(harpArps[bar][0] * 0.5, 0.02, 3.0);
        }
      } else if (this.musicStyle === 'rhodes_cafe') {
        const step = this.stepIndex % 32;
        const bar = Math.floor(step / 8);
        const beat = step % 8;
        const chord = rhodesChords[bar];
        if (beat === 0 || beat === 5) {
          chord.forEach((f, idx) => {
            setTimeout(() => {
              if (!this.muted && this.musicEnabled) {
                this.playRhodesNote(f, beat === 0 ? 0.032 : 0.022, 2.1);
              }
            }, idx * 28);
          });
        } else if (beat === 3) {
          this.playRhodesNote(chord[4] * 1.5, 0.028, 1.3);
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

    // Rich time-of-day nature ambience:
    // - Morning/Noon: diverse clear birds (sparrow, songbird trill, garden dove)
    // - Afternoon: resonant Vietnamese summer cicadas + occasional afternoon bird
    // - Evening: clear multi-layered crickets
    this.natureTimer = setInterval(() => {
      if (this.muted || !this.ambienceEnabled || !this.ctx || !this.masterGain) return;
      const isHeavyStorm = this.currentWeather === 'rain' || this.currentWeather === 'storm';
      if (isHeavyStorm) return;

      if (this.currentSlot === 'noon') {
        // Morning / Noon: lively diverse birds
        if (Math.random() < 0.72) {
          this.playBirdChirp();
        }
      } else if (this.currentSlot === 'afternoon') {
        // Afternoon: cicada chorus + occasional distant bird
        const r = Math.random();
        if (r < 0.65) {
          this.playCicadaChorus();
        } else if (r < 0.85) {
          this.playBirdChirp();
        }
      } else {
        // Evening: clear, layered night crickets
        if (Math.random() < 0.78) {
          this.playCricketPulse();
        }
      }
    }, 2000);
  }

  private playWarmPianoNote(freq: number, volume: number, duration: number) {
    if (!this.ctx || !this.musicBus) return;
    const t = this.ctx.currentTime;

    // Warm felt piano: pure sine fundamental + gentle triangle overtone
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, t);

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, t);
    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.18, t);
    overtoneGain.gain.exponentialRampToValueAtTime(0.02, t + 0.55);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(1800, freq * 3.4), t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 1.35), t + duration * 0.75);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(volume, t + 0.022);
    env.gain.exponentialRampToValueAtTime(volume * 0.35, t + 0.55);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc1.connect(filter);
    osc2.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(env);
    env.connect(this.musicBus);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + duration + 0.06);
    osc2.stop(t + duration + 0.06);
  }

  private playHarpNote(freq: number, volume: number, duration: number) {
    if (!this.ctx || !this.musicBus) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);

    const harmonic = this.ctx.createOscillator();
    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2, t);
    const hGain = this.ctx.createGain();
    hGain.gain.setValueAtTime(0.22, t);
    hGain.gain.exponentialRampToValueAtTime(0.01, t + 0.4);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(volume, t + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc.connect(env);
    harmonic.connect(hGain);
    hGain.connect(env);
    env.connect(this.musicBus);
    osc.start(t);
    harmonic.start(t);
    osc.stop(t + duration + 0.04);
    harmonic.stop(t + duration + 0.04);
  }

  private playRhodesNote(freq: number, volume: number, duration: number) {
    if (!this.ctx || !this.musicBus) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    // Classic Rhodes bell tine + warm tremolo
    const tine = this.ctx.createOscillator();
    tine.type = 'sine';
    tine.frequency.setValueAtTime(freq * 3, t);
    const tineGain = this.ctx.createGain();
    tineGain.gain.setValueAtTime(0.14, t);
    tineGain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 4.2;
    const lfoDepth = this.ctx.createGain();
    lfoDepth.gain.value = volume * 0.18;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(volume, t + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    lfo.connect(lfoDepth);
    lfoDepth.connect(env.gain);
    osc.connect(env);
    tine.connect(tineGain);
    tineGain.connect(env);
    env.connect(this.musicBus);

    osc.start(t);
    tine.start(t);
    lfo.start(t);
    osc.stop(t + duration + 0.05);
    tine.stop(t + 0.22);
    lfo.stop(t + duration + 0.05);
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
    const species = Math.floor(Math.random() * 3);

    if (species === 0) {
      // 1. Bright sparrow triple chirp
      const base = 2300 + Math.random() * 550;
      [0, 0.13, 0.28].forEach((offset, i) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base * (i === 1 ? 1.12 : 1), now + offset);
        osc.frequency.exponentialRampToValueAtTime(base * 1.38, now + offset + 0.055);
        osc.frequency.exponentialRampToValueAtTime(base * 0.92, now + offset + 0.11);

        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.linearRampToValueAtTime(0.062, now + offset + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.12);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.13);
      });
    } else if (species === 1) {
      // 2. Melodious garden songbird warble
      const notes = [2650, 3250, 2950, 3550];
      notes.forEach((freq, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const t = now + idx * 0.11;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.15, t + 0.07);

        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.055, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.11);
      });
    } else {
      // 3. Soft warm morning dove coo (2 gentle low notes)
      [0, 0.24].forEach((offset, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const t = now + offset;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(idx === 0 ? 720 : 610, t);
        osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 640 : 540, t + 0.2);

        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.052, t + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.24);
      });
    }
  }

  private playCicadaChorus() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const dur = 1.9 + Math.random() * 0.8;

    // Soft distant afternoon cicada shimmer: filtered organic noise (no harsh sawtooth)
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / this.ctx.sampleRate;
      // Gentle rhythmic cicada pulse envelope (~16Hz shimmer)
      const shimmer = 0.65 + 0.35 * Math.sin(2 * Math.PI * 16 * t);
      data[i] = (Math.random() * 2 - 1) * shimmer;
    }

    const noiseSrc = this.ctx.createBufferSource();
    noiseSrc.buffer = buf;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 3150 + Math.random() * 250;
    bp.Q.value = 3.4;

    // Warm lowpass ceiling so it never sounds piercing
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3900;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.028, now + 0.45);
    env.gain.setValueAtTime(0.024, now + dur - 0.55);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    noiseSrc.connect(bp);
    bp.connect(lp);
    lp.connect(env);
    env.connect(this.masterGain);
    noiseSrc.start(now);
  }

  private playCricketPulse() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const isClose = Math.random() < 0.65;
    const pulses = isClose ? 4 : 5;
    const freq = isClose ? 3950 + Math.random() * 200 : 4550 + Math.random() * 220;
    const vol = isClose ? 0.038 : 0.024;

    for (let i = 0; i < pulses; i++) {
      const t = now + i * 0.085;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.linearRampToValueAtTime(freq * 1.03, t + 0.03);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.068);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.075);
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
