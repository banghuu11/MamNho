import { useCallback, useEffect, useState } from 'react';

export type WeatherCondition =
  | 'sunny'
  | 'mild_sun'
  | 'cloudy'
  | 'pre_rain'
  | 'mist'
  | 'drizzle'
  | 'rain'
  | 'storm';

export interface RealtimeWeather {
  condition: WeatherCondition;
  temperature: number | null;
  windSpeedKmh: number | null;
  windGustKmh: number | null;
  label: string;
  locationName: string;
  isLive: boolean;
}

const CONDITION_LABELS: Record<WeatherCondition, string> = {
  sunny: 'Nắng đẹp',
  mild_sun: 'Nắng dịu',
  cloudy: 'Nhiều mây',
  pre_rain: 'Chuyển mưa',
  mist: 'Sương mù',
  drizzle: 'Mưa phùn',
  rain: 'Mưa rào',
  storm: 'Mưa giông',
};

function mapRealtimeWeather(
  code: number,
  cloudCover: number,
  humidity: number
): WeatherCondition {
  // Thunderstorm
  if (code >= 95) return 'storm';
  // Rain / showers
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  // Drizzle / light mist rain
  if (code >= 51 && code <= 57) return 'drizzle';
  // Fog / mist
  if (code === 45 || code === 48) return 'mist';
  // Overcast: distinguish "Chuyển mưa" (heavy dark clouds + high humidity) vs "Nhiều mây"
  if (code === 3) {
    if (cloudCover >= 85 && humidity >= 78) return 'pre_rain';
    return 'cloudy';
  }
  // Partly cloudy / mild sun
  if (code === 1 || code === 2) return 'mild_sun';
  // Clear sky
  return 'sunny';
}

async function fetchIpLocation(): Promise<{ lat: number; lon: number; name: string } | null> {
  try {
    const res = await fetch('https://get.geojs.io/v1/ip/geo.json');
    if (res.ok) {
      const json = await res.json();
      const lat = parseFloat(json?.latitude);
      const lon = parseFloat(json?.longitude);
      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        return {
          lat,
          lon,
          name: json?.city || json?.region || '',
        };
      }
    }
  } catch {
    // try backup provider
  }

  try {
    const res = await fetch('https://ipwho.is/');
    if (res.ok) {
      const json = await res.json();
      const lat = Number(json?.latitude);
      const lon = Number(json?.longitude);
      if (json?.success && Number.isFinite(lat) && Number.isFinite(lon)) {
        return {
          lat,
          lon,
          name: json?.city || json?.region || '',
        };
      }
    }
  } catch {
    // offline or blocked
  }

  return null;
}

async function fetchReverseCity(lat: number, lon: number): Promise<string> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&accept-language=vi`
    );
    if (!res.ok) return '';
    const json = await res.json();
    const addr = json?.address;
    return addr?.city || addr?.town || addr?.state || addr?.county || '';
  } catch {
    return '';
  }
}

async function fetchOpenMeteo(
  lat: number,
  lon: number,
  locationName: string
): Promise<RealtimeWeather> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,weather_code,cloud_cover,relative_humidity_2m,wind_speed_10m,wind_gusts_10m&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Weather fetch failed');
  const json = await res.json();
  const cur = json?.current ?? {};
  const code = Number(cur.weather_code ?? 0);
  const cloudCover = Number(cur.cloud_cover ?? 0);
  const humidity = Number(cur.relative_humidity_2m ?? 60);
  const temp =
    typeof cur.temperature_2m === 'number'
      ? Math.round(cur.temperature_2m)
      : null;
  const windSpeedKmh =
    typeof cur.wind_speed_10m === 'number'
      ? Math.round(cur.wind_speed_10m)
      : null;
  const windGustKmh =
    typeof cur.wind_gusts_10m === 'number'
      ? Math.round(cur.wind_gusts_10m)
      : null;

  const condition = mapRealtimeWeather(code, cloudCover, humidity);
  return {
    condition,
    temperature: temp,
    windSpeedKmh,
    windGustKmh,
    label: CONDITION_LABELS[condition],
    locationName,
    isLive: true,
  };
}

export function useRealtimeWeather() {
  const [weather, setWeather] = useState<RealtimeWeather>({
    condition: 'mild_sun',
    temperature: null,
    windSpeedKmh: null,
    windGustKmh: null,
    label: 'Đang định vị…',
    locationName: '',
    isLive: false,
  });

  const refresh = useCallback(() => {
    let active = true;

    const loadAt = async (lat: number, lon: number, name: string) => {
      try {
        const data = await fetchOpenMeteo(lat, lon, name);
        if (active) setWeather(data);
      } catch {
        if (active) {
          setWeather((prev) => ({
            ...prev,
            label: 'Không tải được thời tiết',
            isLive: false,
          }));
        }
      }
    };

    const resolveByIp = async () => {
      const ipLoc = await fetchIpLocation();
      if (ipLoc) {
        await loadAt(ipLoc.lat, ipLoc.lon, ipLoc.name);
      } else if (active) {
        setWeather((prev) => ({
          ...prev,
          label: 'Chưa có vị trí',
          locationName: '',
          isLive: false,
        }));
      }
    };

    if (
      typeof navigator !== 'undefined' &&
      'geolocation' in navigator &&
      typeof navigator.geolocation.getCurrentPosition === 'function'
    ) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;
          const city = await fetchReverseCity(latitude, longitude);
          await loadAt(latitude, longitude, city);
        },
        () => {
          resolveByIp();
        },
        { timeout: 5000, maximumAge: 600000 }
      );
    } else {
      resolveByIp();
    }

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const cancel = refresh();
    const interval = setInterval(refresh, 10 * 60 * 1000);
    return () => {
      cancel();
      clearInterval(interval);
    };
  }, [refresh]);

  return { weather, refresh };
}

export function getWeatherLabel(condition: WeatherCondition): string {
  return CONDITION_LABELS[condition];
}
