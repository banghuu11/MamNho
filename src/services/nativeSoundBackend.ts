import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { Platform } from 'react-native';
import { WindStrength } from '../constants/game';
import { WeatherCondition } from '../hooks/useRealtimeWeather';
import type { MusicStyle } from './soundEngine';

const BGM_SOURCES: Record<MusicStyle, number> = {
  warm_piano: require('../../assets/audio/bgm_warm_piano.wav'),
  kalimba_garden: require('../../assets/audio/bgm_kalimba_garden.wav'),
  harp_breeze: require('../../assets/audio/bgm_harp_breeze.wav'),
  rhodes_cafe: require('../../assets/audio/bgm_rhodes_cafe.wav'),
  music_box: require('../../assets/audio/bgm_music_box.wav'),
  ambient_pad: require('../../assets/audio/bgm_ambient_pad.wav'),
};

const AMB_RAIN_SRC = require('../../assets/audio/amb_rain.wav');
const AMB_WIND_SRC = require('../../assets/audio/amb_wind.wav');

const SFX_SOURCES = {
  thunder: require('../../assets/audio/sfx_thunder.wav'),
  water: require('../../assets/audio/sfx_water.wav'),
  fertilizer: require('../../assets/audio/sfx_fertilizer.wav'),
  plant: require('../../assets/audio/sfx_seed.wav'),
  chime: require('../../assets/audio/sfx_seed.wav'),
} as const;

/**
 * Native iOS/Android audio backend powered by expo-audio.
 * Plays bundled lightweight WAV loops for BGM, rain/wind ambience, thunder, and care SFX.
 */
export class NativeSoundBackend {
  private initialized = false;
  private bgmPlayer: AudioPlayer | null = null;
  private bgmStyle: MusicStyle = 'warm_piano';
  private rainPlayer: AudioPlayer | null = null;
  private windPlayer: AudioPlayer | null = null;
  private sfxPlayers: Partial<Record<keyof typeof SFX_SOURCES, AudioPlayer>> = {};

  private muted = true;
  private musicEnabled = true;
  private ambienceEnabled = true;
  private weather: WeatherCondition = 'mild_sun';
  private wind: WindStrength = 'calm';

  private ensureInitialized() {
    if (Platform.OS === 'web' || this.initialized) return;
    this.initialized = true;

    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
      interruptionMode: 'mixWithOthers',
    }).catch(() => {});

    try {
      this.bgmPlayer = createAudioPlayer(BGM_SOURCES[this.bgmStyle]);
      this.bgmPlayer.loop = true;
      this.bgmPlayer.volume = 0.42;

      this.rainPlayer = createAudioPlayer(AMB_RAIN_SRC);
      this.rainPlayer.loop = true;
      this.rainPlayer.volume = 0;

      this.windPlayer = createAudioPlayer(AMB_WIND_SRC);
      this.windPlayer.loop = true;
      this.windPlayer.volume = 0;
    } catch {
      // Gracefully ignore if native audio module is unavailable
    }
  }

  private syncPlayback() {
    if (Platform.OS === 'web') return;
    if (!this.muted) {
      this.ensureInitialized();
    }
    if (!this.initialized) return;

    // 1. BGM
    if (this.bgmPlayer) {
      if (!this.muted && this.musicEnabled) {
        this.bgmPlayer.volume = 0.42;
        if (!this.bgmPlayer.playing) {
          this.bgmPlayer.play();
        }
      } else if (this.bgmPlayer.playing) {
        this.bgmPlayer.pause();
      }
    }

    // 2. Rain ambience
    const ambienceOn = !this.muted && this.ambienceEnabled;
    let rainVol = 0;
    if (ambienceOn) {
      if (this.weather === 'drizzle') rainVol = 0.16;
      else if (this.weather === 'rain') rainVol = 0.34;
      else if (this.weather === 'storm') rainVol = 0.48;
    }
    if (this.rainPlayer) {
      this.rainPlayer.volume = rainVol;
      if (rainVol > 0) {
        if (!this.rainPlayer.playing) this.rainPlayer.play();
      } else if (this.rainPlayer.playing) {
        this.rainPlayer.pause();
      }
    }

    // 3. Wind ambience
    let windVol = 0;
    if (ambienceOn) {
      if (this.wind === 'breezy') windVol = 0.12;
      else if (this.wind === 'strong') windVol = 0.28;
      else if (this.wind === 'gale') windVol = 0.42;
    }
    if (this.windPlayer) {
      this.windPlayer.volume = windVol;
      if (windVol > 0) {
        if (!this.windPlayer.playing) this.windPlayer.play();
      } else if (this.windPlayer.playing) {
        this.windPlayer.pause();
      }
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    this.syncPlayback();
  }

  public setSettings(
    musicEnabled: boolean,
    ambienceEnabled: boolean,
    musicStyle: MusicStyle
  ) {
    this.musicEnabled = musicEnabled;
    this.ambienceEnabled = ambienceEnabled;

    if (this.bgmStyle !== musicStyle) {
      this.bgmStyle = musicStyle;
      if (this.bgmPlayer) {
        try {
          this.bgmPlayer.replace(BGM_SOURCES[musicStyle]);
          this.bgmPlayer.loop = true;
        } catch {
          // Ignore replace error
        }
      }
    }
    this.syncPlayback();
  }

  public updateEnvironment(weather: WeatherCondition, wind: WindStrength) {
    this.weather = weather;
    this.wind = wind;
    this.syncPlayback();
  }

  public playOneShot(kind: keyof typeof SFX_SOURCES, volume = 0.7) {
    if (Platform.OS === 'web' || this.muted || !this.ambienceEnabled) return;
    this.ensureInitialized();
    try {
      let player = this.sfxPlayers[kind];
      if (!player) {
        player = createAudioPlayer(SFX_SOURCES[kind]);
        this.sfxPlayers[kind] = player;
      }
      player.volume = volume;
      player.seekTo(0).catch(() => {});
      player.play();
    } catch {
      // Ignore SFX errors on unsupported runtimes
    }
  }

  public dispose() {
    const all: Array<AudioPlayer | undefined | null> = [
      this.bgmPlayer,
      this.rainPlayer,
      this.windPlayer,
      ...Object.values(this.sfxPlayers),
    ];
    for (const p of all) {
      try {
        p?.pause();
        p?.remove();
      } catch {
        // Ignore cleanup errors
      }
    }
    this.bgmPlayer = null;
    this.rainPlayer = null;
    this.windPlayer = null;
    this.sfxPlayers = {};
    this.initialized = false;
  }
}
