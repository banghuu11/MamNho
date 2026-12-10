import { useCallback, useEffect, useState } from 'react';
import { CareSlot, WindStrength } from '../constants/game';
import { MusicStyle, soundEngine } from '../services/soundEngine';
import { ActionFx } from '../types/game';
import { WeatherCondition } from './useRealtimeWeather';

export function useSoundscape(
  weather: WeatherCondition,
  wind: WindStrength,
  slot: CareSlot,
  activeFx: ActionFx | null
) {
  const [soundOn, setSoundOn] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [ambienceEnabled, setAmbienceEnabled] = useState(true);
  const [musicStyle, setMusicStyle] = useState<MusicStyle>('lofi_guitar');

  useEffect(() => {
    soundEngine.updateEnvironment(weather, wind, slot);
  }, [weather, wind, slot]);

  useEffect(() => {
    soundEngine.setSettings(musicEnabled, ambienceEnabled, musicStyle);
  }, [ambienceEnabled, musicEnabled, musicStyle]);

  useEffect(() => {
    soundEngine.setMuted(!soundOn);
  }, [soundOn]);

  useEffect(() => {
    if (activeFx) {
      soundEngine.playSfx(activeFx);
    }
  }, [activeFx]);

  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      soundEngine.setMuted(!next);
      if (next) {
        soundEngine.playSfx('chime');
      }
      return next;
    });
  }, []);

  const toggleMusic = useCallback(() => {
    setMusicEnabled((prev) => !prev);
  }, []);

  const toggleAmbience = useCallback(() => {
    setAmbienceEnabled((prev) => !prev);
  }, []);

  return {
    soundOn,
    musicEnabled,
    ambienceEnabled,
    musicStyle,
    setMusicStyle,
    toggleSound,
    toggleMusic,
    toggleAmbience,
    playChime: () => soundEngine.playSfx('chime'),
  };
}
