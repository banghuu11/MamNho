import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  Pattern,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import {
  CARE_SLOTS,
  CareSlot,
  DecorItemCode,
  DigitalGiftItem,
  PotStyle,
  SEASONS,
  Season,
  WALL_COLORS,
  WINDOW_FRAME_STYLES,
  WallColor,
  WallPattern,
  WindStrength,
  WindowFrameStyle,
} from '../../constants/game';
import { WeatherCondition } from '../../hooks/useRealtimeWeather';
import { ActionFx, PlantStage } from '../../types/game';
import { PlantIllustration } from './PlantIllustration';

const PET_LINES = [
  'Nắng hôm nay dễ chịu quá ☀️',
  'Cảm ơn bạn đã ghé thăm 🌿',
  'Mình đang lớn thêm một chút 🌱',
  'Cho mình chút nước nhé 💧',
  'Trời hôm nay mát mẻ ghê 🍃',
];

import {
  DROP_CONFIG,
  FertilizerBagAction,
  RainDrop,
  SeedPlantAction,
  WateringCanAction,
} from './window/WindowCareFx';
import {
  AMBIENT_RAIN_DROPS,
  AmbientRainStreak,
  CuteButterfly,
  DriftingCloud,
  FloatingMote,
  LightningFlash,
  MOTES_CONFIG,
  SeasonalParticle,
  WIND_PATHS,
  WindRibbon,
} from './window/WindowWeatherFx';

const USE_NATIVE = Platform.OS !== 'web';
const RAY_ANGLES = Array.from({ length: 18 }, (_, i) => i * 20);


interface WindowSceneProps {
  stage: PlantStage;
  hasPlantedSeed: boolean;
  flower: DigitalGiftItem;
  potStyle: PotStyle;
  wallPattern: WallPattern;
  wallColor: WallColor;
  frameStyle: WindowFrameStyle;
  equippedDecor: {
    left: DecorItemCode | null;
    right: DecorItemCode | null;
    top: DecorItemCode | null;
  };
  happy: boolean;
  fx: ActionFx | null;
  timeSlot: CareSlot;
  season: Season;
  windStrength: WindStrength;
  weatherCondition: WeatherCondition;
  temperature: number | null;
  weatherLabel: string;
}

export const WindowScene = React.memo(function WindowScene({
  stage,
  hasPlantedSeed,
  flower,
  potStyle,
  wallPattern,
  wallColor,
  frameStyle,
  equippedDecor,
  happy,
  fx,
  timeSlot,
  season,
  windStrength,
  weatherCondition,
}: WindowSceneProps) {
  const slotTheme = CARE_SLOTS.find((s) => s.key === timeSlot) ?? CARE_SLOTS[0];
  const seasonTheme = SEASONS.find((s) => s.key === season) ?? SEASONS[0];
  const wallColorTheme =
    WALL_COLORS.find((w) => w.key === wallColor) ?? WALL_COLORS[0];
  const frameTheme =
    WINDOW_FRAME_STYLES.find((f) => f.key === frameStyle) ??
    WINDOW_FRAME_STYLES[0];
  const isEvening = timeSlot === 'evening';
  const isAfternoon = timeSlot === 'afternoon';
  const isSunny = weatherCondition === 'sunny';
  const isMildSun = weatherCondition === 'mild_sun';
  const isCloudy = weatherCondition === 'cloudy';
  const isPreRain = weatherCondition === 'pre_rain';
  const isMist = weatherCondition === 'mist';
  const isDrizzle = weatherCondition === 'drizzle';
  const isRainy =
    weatherCondition === 'rain' ||
    weatherCondition === 'storm' ||
    isDrizzle;
  const isHeavyRain = weatherCondition === 'rain' || weatherCondition === 'storm';
  const isStorm = weatherCondition === 'storm';
  const isOvercast = isCloudy || isPreRain || isMist || isRainy;
  const isDark = isEvening || isStorm;

  // Wind multiplier: strong wind when pre-rain, raining or storming
  const windSpeedFactor =
    windStrength === 'gale'
      ? 0.34
      : windStrength === 'strong'
      ? 0.48
      : windStrength === 'breezy'
      ? 0.75
      : 1;

  const skyTop = isStorm
    ? isEvening
      ? '#111C2B'
      : '#455769'
    : weatherCondition === 'rain'
    ? isEvening
      ? '#162538'
      : '#667E94'
    : isDrizzle
    ? isEvening
      ? '#1B2D42'
      : '#859DB0'
    : isPreRain
    ? isEvening
      ? '#192636'
      : '#5B6F82'
    : isMist
    ? isEvening
      ? '#26394D'
      : '#BCCAD4'
    : isCloudy
    ? isEvening
      ? '#1E314A'
      : '#9BBBD4'
    : isMildSun
    ? isEvening
      ? slotTheme.skyTop
      : isAfternoon
      ? '#F2C9A2'
      : '#C6E3F7'
    : slotTheme.skyTop;

  const skyBottom = isStorm
    ? isEvening
      ? '#25384F'
      : '#7F92A4'
    : weatherCondition === 'rain'
    ? isEvening
      ? '#304963'
      : '#B1C3D1'
    : isDrizzle
    ? isEvening
      ? '#354E69'
      : '#C9D7E2'
    : isPreRain
    ? isEvening
      ? '#314459'
      : '#9BAAB8'
    : isMist
    ? isEvening
      ? '#496178'
      : '#E8EFF4'
    : isCloudy
    ? isEvening
      ? '#3A5373'
      : '#DCE7F0'
    : isMildSun
    ? isEvening
      ? slotTheme.skyBottom
      : isAfternoon
      ? '#FFF4E2'
      : '#F5FAFD'
    : slotTheme.skyBottom;

  const cloudTint = isStorm
    ? '#5C6C7D'
    : isPreRain
    ? '#7A8A99'
    : isHeavyRain
    ? '#9AA9B6'
    : isCloudy || isDrizzle
    ? '#DCE4EB'
    : '#FFFFFF';

  const cloudOpacity = isEvening
    ? 0.34
    : isPreRain || isStorm
    ? 0.92
    : isCloudy || isMist
    ? 0.88
    : isSunny
    ? 0.62
    : 0.85;

  const hillColor =
    isHeavyRain || isPreRain
      ? isEvening
        ? '#244538'
        : season === 'autumn'
        ? '#9A8C64'
        : season === 'winter'
        ? '#7B929B'
        : '#7FA886'
      : isMist
      ? isEvening
        ? '#2E4C47'
        : '#A8BFB5'
      : isEvening
      ? '#2B5242'
      : seasonTheme.nearHill;

  const farHillColor = isEvening
    ? '#203B44'
    : isMist
    ? '#B7C8C8'
    : isHeavyRain || isPreRain
    ? '#6C8B8C'
    : seasonTheme.farHill;

  const midHillColor = isEvening
    ? '#25483E'
    : isMist
    ? '#9EB5B2'
    : isHeavyRain || isPreRain
    ? '#749C81'
    : seasonTheme.midHill;
  const raysSpin = useRef(new Animated.Value(0)).current;
  const awningFlap = useRef(new Animated.Value(0)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;
  const [petCount, setPetCount] = useState(0);
  const [petHappy, setPetHappy] = useState(false);
  const [speech, setSpeech] = useState<string | null>(null);
  const petTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handlePetPlant = () => {
    setPetCount((c) => c + 1);
    setPetHappy(true);
    setSpeech(PET_LINES[petCount % PET_LINES.length]);
    if (petTimerRef.current) clearTimeout(petTimerRef.current);
    petTimerRef.current = setTimeout(() => {
      setPetHappy(false);
      setSpeech(null);
    }, 1800);
  };

  useEffect(() => {
    return () => {
      if (petTimerRef.current) clearTimeout(petTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const raysLoop = Animated.loop(
      Animated.timing(raysSpin, {
        toValue: 1,
        duration: 75000,
        easing: Easing.linear,
        useNativeDriver: USE_NATIVE,
      })
    );
    const flapDuration = Math.round(2600 * windSpeedFactor);
    const awningLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(awningFlap, {
          toValue: 1,
          duration: flapDuration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE,
        }),
        Animated.timing(awningFlap, {
          toValue: 0,
          duration: flapDuration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE,
        }),
      ])
    );
    const shimmerLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 3600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 3600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE,
        }),
      ])
    );

    raysLoop.start();
    awningLoop.start();
    shimmerLoop.start();

    return () => {
      raysLoop.stop();
      awningLoop.stop();
      shimmerLoop.stop();
    };
  }, [awningFlap, raysSpin, shimmerAnim, windSpeedFactor]);

  const bricks = useMemo(() => {
    const palette = wallColorTheme.bricks;
    const items: { key: string; x: number; y: number; fill: string }[] = [];
    for (let k = 0; k < 8; k++) {
      const off = (k % 2) * 20;
      for (let j = -1; j < 6; j++) {
        const jj = ((j % 6) + 6) % 6;
        const hash = Math.abs((Math.sin(k * 17.3 + jj * 5.7) * 43758) % 1);
        const fill = palette[Math.floor(hash * palette.length)];
        items.push({
          key: `${k}-${j}`,
          x: j * 40 + off,
          y: k * 10,
          fill,
        });
      }
    }
    return items;
  }, [wallColorTheme]);

  const raysRotate = raysSpin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const awningScaleY = awningFlap.interpolate({
    inputRange: [0, 1],
    outputRange: [
      1,
      windStrength === 'gale' ? 1.1 : windStrength === 'strong' ? 1.075 : 1.04,
    ],
  });

  const awningSkewX = awningFlap.interpolate({
    inputRange: [0, 1],
    outputRange: [
      '0deg',
      windStrength === 'gale'
        ? '-4.2deg'
        : windStrength === 'strong'
        ? '-3deg'
        : '-1.4deg',
    ],
  });

  const shaftOpacity = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [isDark ? 0.28 : 0.35, isDark ? 0.72 : 0.85],
  });

  return (
    <View style={[styles.windowOuter, { backgroundColor: wallColorTheme.base }]}>
      {/* Layer 1: Exterior Sky, Rotating Sun Rays, Clouds, Hill, Wind, Leaves, Awning */}
      <View style={styles.glass}>
        {/* Sky & Hill Base */}
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 260 222"
          preserveAspectRatio="none"
          style={styles.absFill}
        >
          <Defs>
            <LinearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={skyTop} />
              <Stop offset="1" stopColor={skyBottom} />
            </LinearGradient>
            <RadialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
              <Stop
                offset="0"
                stopColor={isEvening ? '#E8F2FF' : isAfternoon ? '#FFD79A' : '#FFF6C4'}
                stopOpacity={isEvening ? '0.6' : '0.95'}
              />
              <Stop
                offset="0.45"
                stopColor={isEvening ? '#BFD8FF' : isAfternoon ? '#FFBE76' : '#FFEEA0'}
                stopOpacity={isEvening ? '0.2' : '0.45'}
              />
              <Stop offset="1" stopColor="#FFEEA0" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width="260" height="222" fill="url(#skyGrad)" />
          {!isRainy && !isPreRain && isEvening && (
            <G>
              {/* Crescent moon & twinkling night stars */}
              <Circle cx="64" cy="64" r="44" fill="url(#sunGlow)" />
              <Circle cx="64" cy="64" r="18" fill="#FFF7D6" />
              <Circle cx="72" cy="59" r="15" fill={skyTop} />
              {[
                [128, 68, 1.8],
                [168, 84, 1.4],
                [210, 72, 2.0],
                [146, 108, 1.3],
                [192, 114, 1.6],
                [96, 98, 1.4],
              ].map(([cx, cy, r], idx) => (
                <Circle
                  key={idx}
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill="#FFFCE6"
                  opacity={isCloudy || isMist ? 0.35 : 0.85}
                />
              ))}
            </G>
          )}
          {!isRainy && !isPreRain && !isEvening && (
            <G opacity={isMist ? 0.35 : isCloudy ? 0.45 : isMildSun ? 0.82 : 1}>
              <Circle cx="62" cy={isAfternoon ? 78 : 56} r="62" fill="url(#sunGlow)" />
              <Circle
                cx="62"
                cy={isAfternoon ? 78 : 56}
                r="24"
                fill={isAfternoon ? '#FFE2A8' : '#FFF6C4'}
              />
            </G>
          )}
        </Svg>

        {/* Slowly Rotating Sunburst Rays (sunny / mild sun daytime only) */}
        {!isEvening && (isSunny || isMildSun) && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.raysSpinner,
              {
                top: isAfternoon ? -98 : -120,
                opacity: isMildSun ? 0.34 : isAfternoon ? 0.52 : 0.7,
                transform: [{ rotate: raysRotate }],
              },
            ]}
          >
            <Svg width="100%" height="100%" viewBox="-180 -180 360 360">
              {RAY_ANGLES.map((deg) => (
                <Polygon
                  key={deg}
                  points="0,0 -8,-175 8,-175"
                  fill={isAfternoon ? '#FFE0B0' : '#FFF8CD'}
                  opacity={0.45}
                  transform={`rotate(${deg})`}
                />
              ))}
            </Svg>
          </Animated.View>
        )}

        {/* Drifting Clouds (tinted & accelerated by weather/wind) */}
        <DriftingCloud
          top={56}
          width={isPreRain || isStorm ? 108 : 86}
          duration={Math.round(38000 * windSpeedFactor)}
          initialProgress={0.12}
          opacity={cloudOpacity}
          tint={cloudTint}
        />
        <DriftingCloud
          top={94}
          width={isPreRain || isStorm ? 92 : 66}
          duration={Math.round(50000 * windSpeedFactor)}
          initialProgress={0.55}
          opacity={cloudOpacity * 0.92}
          tint={cloudTint}
        />
        <DriftingCloud
          top={42}
          width={isPreRain || isStorm ? 100 : 74}
          duration={Math.round(62000 * windSpeedFactor)}
          initialProgress={0.82}
          opacity={cloudOpacity * 0.85}
          tint={cloudTint}
        />
        {(isPreRain || isCloudy || isStorm) && (
          <DriftingCloud
            top={72}
            width={116}
            duration={Math.round(44000 * windSpeedFactor)}
            initialProgress={0.34}
            opacity={cloudOpacity}
            tint={cloudTint}
          />
        )}

        {/* Distant Lightning behind the far hills */}
        {isStorm && <LightningFlash />}

        {/* 5-Layer Atmospheric Landscape Background (Mountains -> Pines -> Fence -> Meadow) */}
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 260 222"
          preserveAspectRatio="none"
          style={styles.absFill}
          pointerEvents="none"
        >
          <Defs>
            {/* Atmospheric haze separating far mountains from mid hills */}
            <LinearGradient id="horizonHaze" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={skyBottom} stopOpacity="0" />
              <Stop offset="0.65" stopColor={skyBottom} stopOpacity={isEvening ? '0.28' : '0.48'} />
              <Stop offset="1" stopColor={skyBottom} stopOpacity="0" />
            </LinearGradient>
            <LinearGradient id="farMtnGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={farHillColor} stopOpacity="0.88" />
              <Stop offset="1" stopColor={skyBottom} stopOpacity="0.5" />
            </LinearGradient>
            <LinearGradient id="midHillGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={midHillColor} />
              <Stop offset="1" stopColor={hillColor} />
            </LinearGradient>
          </Defs>

          {/* Layer A: Distant Misty Mountain Range */}
          <Path
            d="M-10 222 L-10 156 L26 124 L62 146 L104 114 L152 148 L194 122 L236 144 L270 132 L270 222 Z"
            fill="url(#farMtnGrad)"
          />

          {/* Soft atmospheric horizon mist between far mountains and mid hills */}
          <Rect x="0" y="128" width="260" height="44" fill="url(#horizonHaze)" />

          {/* Layer B: Mid Rolling Hill */}
          <Path
            d="M-20 222 Q58 148 136 168 Q206 144 280 222 Z"
            fill="url(#midHillGrad)"
          />

          {/* Layered Pine & Cypress Tree Cluster */}
          <G opacity={0.9}>
            {/* Tall cypress 1 */}
            <Rect x="211" y="164" width="3" height="10" fill={isEvening ? '#1D2E2A' : '#6F5847'} />
            <Polygon
              points="212.5,134 203,166 222,166"
              fill={isEvening ? '#1D3E36' : isHeavyRain || isPreRain ? '#537B67' : '#5EA46C'}
            />
            <Polygon
              points="212.5,134 206,154 219,154"
              fill={isEvening ? '#254C42' : isHeavyRain || isPreRain ? '#628D76' : '#70BA7D'}
            />
            {/* Medium pine 2 */}
            <Rect x="226" y="168" width="2.8" height="9" fill={isEvening ? '#1D2E2A' : '#6F5847'} />
            <Polygon
              points="227.4,144 219,170 236,170"
              fill={isEvening ? '#193730' : isHeavyRain || isPreRain ? '#4C7260' : '#4E945E'}
            />
            {/* Soft leafy tree on left */}
            <Rect x="62" y="159" width="2.5" height="9" fill={isEvening ? '#1D2E2A' : '#755D4B'} />
            <Circle
              cx="63"
              cy="154"
              r="7.5"
              fill={isEvening ? '#20423A' : isHeavyRain || isPreRain ? '#5D8770' : '#6CB574'}
            />
            <Circle
              cx="69"
              cy="157"
              r="5.5"
              fill={isEvening ? '#284F45' : isHeavyRain || isPreRain ? '#6B967E' : '#7FC685'}
            />
          </G>

          {/* Layer D: Foreground Lush Meadow Hill */}
          <Path d="M-24 222 Q130 166 284 222 Z" fill={hillColor} />

          {/* Subtle Foreground Low Wooden Garden Fence */}
          <G opacity={isEvening ? 0.55 : 0.72}>
            <Rect
              x="0"
              y="204"
              width="260"
              height="2.6"
              fill={isEvening ? '#4C5E6B' : '#E8DFCF'}
            />
            <Rect
              x="0"
              y="212"
              width="260"
              height="2.6"
              fill={isEvening ? '#4C5E6B' : '#DFD4C2'}
            />
            {[10, 28, 46, 64, 196, 214, 232, 250].map((px) => (
              <Rect
                key={px}
                x={px}
                y="198"
                width="4"
                height="24"
                rx="1.5"
                fill={isEvening ? '#5A6D7A' : '#EFE7D8'}
              />
            ))}
          </G>

          {/* Foreground Soft Bushes & Tiny Wildflower Dots */}
          <Circle cx="18" cy="216" r="14" fill={isEvening ? '#1F3E34' : '#6EB574'} opacity={0.85} />
          <Circle cx="36" cy="220" r="11" fill={isEvening ? '#274B3F' : '#80C784'} opacity={0.9} />
          <Circle cx="242" cy="216" r="15" fill={isEvening ? '#1F3E34' : '#6EB574'} opacity={0.85} />
          <Circle cx="222" cy="221" r="11" fill={isEvening ? '#274B3F' : '#80C784'} opacity={0.9} />

          {!isEvening && (
            <G opacity={0.85}>
              <Circle cx="22" cy="212" r="2.2" fill={seasonTheme.particleColor} />
              <Circle cx="34" cy="215" r="1.8" fill="#FFF7D6" />
              <Circle cx="236" cy="212" r="2.2" fill={seasonTheme.particleColor} />
              <Circle cx="224" cy="216" r="1.8" fill="#FFF7D6" />
            </G>
          )}
        </Svg>

        {/* Misty Fog Bands (Sương mù) */}
        {isMist && (
          <View pointerEvents="none" style={styles.absFill}>
            <View style={[styles.mistBand, { top: 118, opacity: 0.42 }]} />
            <View style={[styles.mistBand, { top: 156, opacity: 0.56 }]} />
            <View style={[styles.mistBand, { top: 186, opacity: 0.48 }]} />
          </View>
        )}

        {/* Real-time Drizzle / Rain / Storm outside window */}
        {isRainy && (
          <View pointerEvents="none" style={styles.absFill}>
            {(isDrizzle ? AMBIENT_RAIN_DROPS.slice(0, 10) : AMBIENT_RAIN_DROPS).map(
              (drop, idx) => (
                <AmbientRainStreak
                  key={idx}
                  leftPct={drop.leftPct}
                  delay={drop.delay}
                  duration={
                    isStorm
                      ? Math.round(drop.duration * 0.76)
                      : isDrizzle
                      ? Math.round(drop.duration * 1.55)
                      : drop.duration
                  }
                  heavy={isStorm}
                />
              )
            )}
          </View>
        )}

        {/* Animated Sweeping Wind Ribbons */}
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 260 222"
          preserveAspectRatio="none"
          style={styles.absFill}
          pointerEvents="none"
        >
          {WIND_PATHS.map((d, idx) => (
            <WindRibbon
              key={`${windStrength}-${idx}`}
              d={d}
              duration={Math.round((4600 + idx * 700) * windSpeedFactor)}
              delay={Math.round(idx * 900 * windSpeedFactor)}
            />
          ))}
        </Svg>

        {/* Seasonal Floating Particles (Cherry Petals / Green Leaves / Autumn Leaves / Snowflakes) */}
        <SeasonalParticle
          startY={46}
          duration={Math.round(7400 * windSpeedFactor)}
          delay={0}
          season={season}
          color={seasonTheme.particleColor}
        />
        <SeasonalParticle
          startY={96}
          duration={Math.round(8600 * windSpeedFactor)}
          delay={Math.round(2100 * windSpeedFactor)}
          season={season}
          color={seasonTheme.particleAccent}
        />
        <SeasonalParticle
          startY={134}
          duration={Math.round(9200 * windSpeedFactor)}
          delay={Math.round(4200 * windSpeedFactor)}
          season={season}
          color={seasonTheme.particleColor}
        />
        {season === 'winter' && (
          <SeasonalParticle
            startY={68}
            duration={Math.round(6800 * windSpeedFactor)}
            delay={1200}
            season={season}
            color="#FFFFFF"
          />
        )}

        {/* Cute Fluttering Butterfly (sunny / mild sun daytime only) */}
        {(isSunny || isMildSun) && !isEvening && <CuteButterfly />}

        {/* Awning Support Rods (Static) */}
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 260 222"
          preserveAspectRatio="none"
          style={styles.absFill}
          pointerEvents="none"
        >
          <Line
            x1="0"
            y1="132"
            x2="40"
            y2="56"
            stroke="#9AA0A4"
            strokeWidth={4}
            strokeLinecap="round"
          />
          <Line
            x1="260"
            y1="132"
            x2="220"
            y2="56"
            stroke="#9AA0A4"
            strokeWidth={4}
            strokeLinecap="round"
          />
        </Svg>

        {/* Gently Flapping White Fabric Awning */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.absFill,
            {
              transform: [
                { translateY: -80 },
                { scaleY: awningScaleY },
                { skewX: awningSkewX },
                { translateY: 80 },
              ],
            },
          ]}
        >
          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 260 222"
            preserveAspectRatio="none"
          >
            <Defs>
              <LinearGradient id="awnFab" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={frameTheme.awningDark} />
                <Stop offset="1" stopColor={frameTheme.awningLight} />
              </LinearGradient>
              <LinearGradient id="awnSh" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#000000" stopOpacity="0.18" />
                <Stop offset="1" stopColor="#000000" stopOpacity="0" />
              </LinearGradient>
            </Defs>
            <Polygon points="-10,0 270,0 224,52 36,52" fill="url(#awnFab)" />
            <Path
              d="M62 0 L83 52 M130 0 V52 M198 0 L177 52"
              stroke="#FFFFFF"
              strokeOpacity={0.62}
              strokeWidth={1.3}
              fill="none"
            />
            <Rect x="34" y="52" width="192" height="6" rx="2" fill="#AEB3B6" />
            <Rect x="34" y="52" width="192" height="2" fill="#E3E6E8" />
            <Rect x="38" y="58" width="184" height="14" fill="url(#awnSh)" />
          </Svg>
        </Animated.View>
      </View>

      {/* Layer 2: Brick Wall, 3D Recessed Window Reveal, Sash & Deep Stone Sill */}
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 360 350"
        preserveAspectRatio="none"
        style={styles.wallSvg}
        pointerEvents="none"
      >
        <Defs>
          <Pattern
            id="brickPat"
            width="240"
            height="80"
            patternUnits="userSpaceOnUse"
          >
            <Rect width="240" height="80" fill={wallColorTheme.mortar} />
            {bricks.map((b) => (
              <Rect
                key={b.key}
                x={b.x}
                y={b.y}
                width="39"
                height="9"
                rx="1"
                fill={b.fill}
              />
            ))}
          </Pattern>
          <Pattern
            id="woodPat"
            width="48"
            height="80"
            patternUnits="userSpaceOnUse"
          >
            <Rect width="48" height="80" fill={wallColorTheme.base} />
            <Rect x="0" y="0" width="23" height="80" fill={wallColorTheme.bricks[0]} />
            <Rect x="24" y="0" width="23" height="80" fill={wallColorTheme.bricks[1]} />
            <Line x1="23.5" y1="0" x2="23.5" y2="80" stroke={wallColorTheme.accent} strokeWidth={1.3} />
            <Line x1="47.5" y1="0" x2="47.5" y2="80" stroke={wallColorTheme.accent} strokeWidth={1.3} />
            <Line x1="8" y1="0" x2="8" y2="80" stroke="#FFFFFF" strokeOpacity={0.14} strokeWidth={1} />
            <Line x1="33" y1="0" x2="33" y2="80" stroke="#000000" strokeOpacity={0.05} strokeWidth={1} />
          </Pattern>
          <Pattern
            id="tilePat"
            width="44"
            height="22"
            patternUnits="userSpaceOnUse"
          >
            <Rect width="44" height="22" fill={wallColorTheme.mortar} />
            <Rect x="1" y="1" width="20" height="9.5" rx="1" fill={wallColorTheme.bricks[0]} />
            <Rect x="23" y="1" width="20" height="9.5" rx="1" fill={wallColorTheme.bricks[3]} />
            <Rect x="-10" y="12" width="20" height="9.5" rx="1" fill={wallColorTheme.bricks[1]} />
            <Rect x="12" y="12" width="20" height="9.5" rx="1" fill={wallColorTheme.bricks[2]} />
            <Rect x="34" y="12" width="20" height="9.5" rx="1" fill={wallColorTheme.bricks[0]} />
            <Rect x="2" y="2" width="18" height="1.5" fill="#FFFFFF" opacity={0.35} />
            <Rect x="24" y="2" width="18" height="1.5" fill="#FFFFFF" opacity={0.35} />
          </Pattern>
          <LinearGradient id="plasterGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={wallColorTheme.bricks[3]} />
            <Stop offset="0.6" stopColor={wallColorTheme.base} />
            <Stop offset="1" stopColor={wallColorTheme.accent} />
          </LinearGradient>
          {/* Room edge vignette for natural indoor depth */}
          <RadialGradient id="wallVignette" cx="50%" cy="46%" r="65%">
            <Stop offset="0.55" stopColor="#000000" stopOpacity="0" />
            <Stop offset="1" stopColor="#2A1B14" stopOpacity="0.22" />
          </RadialGradient>
          {/* Recessed inner jambs */}
          <LinearGradient id="jambLeft" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={frameTheme.frameMid} />
            <Stop offset="1" stopColor={frameTheme.frameLight} />
          </LinearGradient>
          <LinearGradient id="jambRight" x1="1" y1="0" x2="0" y2="0">
            <Stop offset="0" stopColor={frameTheme.frameDark} />
            <Stop offset="1" stopColor={frameTheme.frameLight} />
          </LinearGradient>
          <LinearGradient id="jambTop" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={frameTheme.frameDark} />
            <Stop offset="1" stopColor={frameTheme.frameMid} />
          </LinearGradient>
          {/* 3D Window Sill Top & Front */}
          <LinearGradient id="sillTopGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={frameTheme.frameMid} />
            <Stop offset="1" stopColor={frameTheme.sillTop} />
          </LinearGradient>
          <LinearGradient id="sillFrontGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={frameTheme.frameLight} />
            <Stop offset="1" stopColor={frameTheme.sillFront} />
          </LinearGradient>
          <LinearGradient id="sillUnderShadow" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#1E130D" stopOpacity="0.34" />
            <Stop offset="1" stopColor="#1E130D" stopOpacity="0" />
          </LinearGradient>
        </Defs>

        {/* Custom Wall (Brick / Plaster / Wood / Tile) with recessed window opening */}
        <G opacity={isDark ? 0.74 : 1}>
          <Path
            fill={
              wallPattern === 'brick'
                ? 'url(#brickPat)'
                : wallPattern === 'wood'
                ? 'url(#woodPat)'
                : wallPattern === 'tile'
                ? 'url(#tilePat)'
                : 'url(#plasterGrad)'
            }
            fillRule="evenodd"
            d="M0 0 H360 V350 H0 Z M44 34 H316 V266 H44 Z"
          />
          <Path
            fill="url(#wallVignette)"
            fillRule="evenodd"
            d="M0 0 H360 V350 H0 Z M44 34 H316 V266 H44 Z"
          />
        </G>

        {/* 3D Perspective Recessed Jambs (wall thickness going back to the glass) */}
        {/* Top soffit */}
        <Polygon points="44,34 316,34 306,44 54,44" fill="url(#jambTop)" />
        {/* Left jamb */}
        <Polygon points="44,34 54,44 54,256 44,266" fill="url(#jambLeft)" />
        {/* Right jamb */}
        <Polygon points="316,34 306,44 306,256 316,266" fill="url(#jambRight)" />

        {/* Subtle inner window glass frame bevel */}
        <Rect
          x="53"
          y="43"
          width="254"
          height="214"
          fill="none"
          stroke="rgba(45, 36, 28, 0.22)"
          strokeWidth={2}
        />
        {/* Outer stone/wood trim around opening */}
        <Rect
          x="43"
          y="33"
          width="274"
          height="233"
          fill="none"
          stroke={frameTheme.frameLight}
          strokeWidth={4}
        />
        <Rect
          x="41"
          y="31"
          width="278"
          height="237"
          fill="none"
          stroke="rgba(30, 18, 12, 0.16)"
          strokeWidth={2}
        />

        {/* 3D Deep Stone Window Sill: Top Plane + Front Lip + Under-Sill Cast Shadow */}
        <Rect x="34" y="278" width="292" height="16" fill="url(#sillUnderShadow)" />
        <Polygon points="54,256 306,256 326,268 34,268" fill="url(#sillTopGrad)" />
        {/* Sunlit highlight on sill top (daytime clear/cloudy) */}
        {!isRainy && !isEvening && (
          <Polygon
            points="92,256 254,256 270,268 74,268"
            fill="rgba(255, 246, 206, 0.65)"
          />
        )}
        {/* Sill front beveled face */}
        <Rect
          x="32"
          y="267"
          width="296"
          height="12"
          rx="3"
          fill="url(#sillFrontGrad)"
        />
        <Rect x="34" y="267" width="292" height="1.5" fill="#FFFFFF" opacity={0.85} />
        <Rect x="34" y="278" width="292" height="1.5" fill="rgba(40, 28, 20, 0.22)" />

        {/* Soft Glass Reflection Sheen */}
        <Polygon
          points="56,46 112,46 78,254 56,254"
          fill="rgba(255,255,255,0.11)"
        />
        <Polygon
          points="120,46 134,46 100,254 88,254"
          fill="rgba(255,255,255,0.06)"
        />

        {/* Ground Contact Shadow directly beneath the Terracotta Pot */}
        <Ellipse
          cx="180"
          cy="264"
          rx="48"
          ry="6"
          fill="rgba(38, 26, 18, 0.15)"
        />
        <Ellipse
          cx="180"
          cy="264"
          rx="34"
          ry="3.6"
          fill="rgba(38, 26, 18, 0.26)"
        />

        {/* Sill Decor — Left Slot (Cốc trà nóng / Mèo ngủ) */}
        {equippedDecor.left === 'tea_cup' && (
          <G>
            <Ellipse cx="88" cy="264" rx="16" ry="3" fill="rgba(38, 26, 18, 0.2)" />
            {/* Curling warm tea steam */}
            <Path
              d="M84 236 Q81 230 85 224 M91 235 Q94 229 90 223"
              stroke="#FFFFFF"
              strokeWidth={1.6}
              strokeLinecap="round"
              opacity={0.72}
              fill="none"
            />
            {/* Mug handle */}
            <Path
              d="M99 246 C106 246 106 256 99 256"
              stroke="#5A7E6E"
              strokeWidth={2.8}
              fill="none"
              strokeLinecap="round"
            />
            {/* Ceramic mug body */}
            <Rect
              x="76"
              y="241"
              width="24"
              height="22"
              rx="6"
              fill="#E8F4EE"
              stroke="#5A7E6E"
              strokeWidth={1.5}
            />
            <Ellipse cx="88" cy="242" rx="11" ry="2.5" fill="#C49A6C" />
          </G>
        )}

        {equippedDecor.left === 'sleeping_cat' && (
          <G>
            <Ellipse cx="90" cy="264" rx="22" ry="3.4" fill="rgba(38, 26, 18, 0.2)" />
            {/* Curled sleeping ginger-cream kitty */}
            <Ellipse
              cx="90"
              cy="255"
              rx="19"
              ry="11"
              fill="#F3C78F"
              stroke="#8C5D34"
              strokeWidth={1.4}
            />
            {/* Tail wrapped around */}
            <Path
              d="M106 259 Q114 256 108 250"
              stroke="#D99B58"
              strokeWidth={4}
              strokeLinecap="round"
              fill="none"
            />
            {/* Kitty head & ears */}
            <Polygon points="75,248 77,239 83,245" fill="#F3C78F" stroke="#8C5D34" strokeWidth={1.2} />
            <Polygon points="89,245 94,239 95,248" fill="#F3C78F" stroke="#8C5D34" strokeWidth={1.2} />
            <Circle cx="84" cy="252" r="9.5" fill="#F7D5A6" stroke="#8C5D34" strokeWidth={1.4} />
            {/* Peaceful closed sleeping eyes */}
            <Path
              d="M79 252 Q81 254 83 252 M86 252 Q88 254 90 252"
              stroke="#5A3C24"
              strokeWidth={1.4}
              strokeLinecap="round"
              fill="none"
            />
            <Circle cx="78" cy="255" r="2" fill="#F29A8F" opacity={0.65} />
            <Circle cx="91" cy="255" r="2" fill="#F29A8F" opacity={0.65} />
          </G>
        )}

        {equippedDecor.left === 'stacked_books' && (
          <G>
            <Ellipse cx="90" cy="264" rx="22" ry="3.2" fill="rgba(38, 26, 18, 0.2)" />
            {/* Bottom sage book */}
            <Rect x="70" y="254" width="40" height="9" rx="2" fill="#6E9E82" stroke="#476B56" strokeWidth={1.2} />
            <Rect x="74" y="256" width="32" height="5" rx="1" fill="#F6F2E9" />
            {/* Middle cream book */}
            <Rect x="73" y="246" width="35" height="8" rx="2" fill="#E3B985" stroke="#9C7444" strokeWidth={1.2} />
            <Rect x="77" y="248" width="27" height="4" rx="1" fill="#FFFDF8" />
            {/* Top slate-blue book */}
            <Rect x="76" y="239" width="29" height="7" rx="2" fill="#7D9EB5" stroke="#4D6C82" strokeWidth={1.2} />
            <Rect x="84" y="241" width="12" height="2" rx="1" fill="#F2E2B8" />
          </G>
        )}

        {equippedDecor.left === 'succulent_mini' && (
          <G>
            <Ellipse cx="88" cy="264" rx="14" ry="2.8" fill="rgba(38, 26, 18, 0.2)" />
            {/* Mini ceramic pot */}
            <Path d="M77 250 H99 L96 263 H80 Z" fill="#F5F1E8" stroke="#A69D8E" strokeWidth={1.3} />
            <Rect x="76" y="248" width="24" height="3.5" rx="1.5" fill="#FFFFFF" stroke="#A69D8E" strokeWidth={1.1} />
            {/* Rosette succulent leaves */}
            <Ellipse cx="88" cy="244" rx="10" ry="5" fill="#6FB37E" stroke="#457D53" strokeWidth={1.1} />
            <Ellipse cx="81" cy="242" rx="5.5" ry="4" fill="#82C490" stroke="#457D53" strokeWidth={1.1} />
            <Ellipse cx="95" cy="242" rx="5.5" ry="4" fill="#82C490" stroke="#457D53" strokeWidth={1.1} />
            <Circle cx="88" cy="240" r="4.5" fill="#9ED8A8" stroke="#457D53" strokeWidth={1.1} />
          </G>
        )}

        {equippedDecor.left === 'vintage_radio' && (
          <G>
            <Ellipse cx="90" cy="264" rx="21" ry="3.2" fill="rgba(38, 26, 18, 0.22)" />
            {/* Antenna */}
            <Line x1="104" y1="240" x2="112" y2="225" stroke="#7A7D80" strokeWidth={1.4} strokeLinecap="round" />
            <Circle cx="112" cy="225" r="1.8" fill="#B5B8BA" />
            {/* Wooden body */}
            <Rect x="71" y="239" width="38" height="24" rx="5" fill="#B57E56" stroke="#6E472B" strokeWidth={1.4} />
            {/* Speaker grille */}
            <Rect x="75" y="243" width="18" height="16" rx="2.5" fill="#E8DCC8" stroke="#8C6B4E" strokeWidth={1} />
            <Line x1="78" y1="247" x2="90" y2="247" stroke="#A8947A" strokeWidth={1.2} />
            <Line x1="78" y1="251" x2="90" y2="251" stroke="#A8947A" strokeWidth={1.2} />
            <Line x1="78" y1="255" x2="90" y2="255" stroke="#A8947A" strokeWidth={1.2} />
            {/* Dial & tuning window */}
            <Rect x="96" y="243" width="9" height="6" rx="1.5" fill="#F8E7B4" stroke="#7A5B3A" strokeWidth={1} />
            <Circle cx="100.5" cy="255" r="3.6" fill="#E8DCC8" stroke="#6E472B" strokeWidth={1.1} />
          </G>
        )}

        {/* Sill Decor — Right Slot (Đèn bàn / Nến thơm / Khung ảnh / Quả cầu tuyết) */}
        {equippedDecor.right === 'candle_jar' && (
          <G>
            <Ellipse cx="272" cy="264" rx="14" ry="2.8" fill="rgba(38, 26, 18, 0.2)" />
            {/* Warm glow halo */}
            <Circle cx="272" cy="237" r={isEvening ? 24 : 12} fill="#FFE28A" opacity={isEvening ? 0.34 : 0.16} />
            {/* Flame */}
            <Path d="M272 232 C275 236 275 240 272 241 C269 240 269 236 272 232 Z" fill="#FFB84D" />
            <Path d="M272 235 C273.5 237.5 273.5 239.5 272 240 C270.5 239.5 270.5 237.5 272 235 Z" fill="#FFF7CC" />
            {/* Amber glass jar */}
            <Rect x="262" y="242" width="20" height="21" rx="4" fill="#F6E6CE" stroke="#B88E62" strokeWidth={1.4} />
            <Rect x="265" y="249" width="14" height="8" rx="1.5" fill="#FFFDF8" opacity={0.9} />
            <Line x1="268" y1="253" x2="276" y2="253" stroke="#C4A684" strokeWidth={1.2} />
          </G>
        )}

        {equippedDecor.right === 'mini_lamp' && (
          <G>
            <Ellipse cx="272" cy="264" rx="16" ry="3" fill="rgba(38, 26, 18, 0.2)" />
            {isEvening && (
              <Circle cx="272" cy="238" r="30" fill="#FFE694" opacity={0.28} />
            )}
            {/* Lamp base & stand */}
            <Rect x="262" y="259" width="20" height="5" rx="2.5" fill="#8C6E58" />
            <Rect x="270" y="244" width="4" height="16" fill="#A68870" />
            {/* Lamp shade */}
            <Polygon
              points="262,226 282,226 288,245 256,245"
              fill={isEvening ? '#FFF0B3' : '#FAF3E3'}
              stroke="#8C6E58"
              strokeWidth={1.4}
            />
          </G>
        )}

        {equippedDecor.right === 'photo_frame' && (
          <G>
            <Ellipse cx="272" cy="264" rx="16" ry="2.8" fill="rgba(38, 26, 18, 0.2)" />
            <Rect
              x="258"
              y="234"
              width="28"
              height="30"
              rx="3"
              fill="#C9986E"
              stroke="#7A5236"
              strokeWidth={1.5}
            />
            <Rect x="262" y="238" width="20" height="22" rx="1.5" fill="#EAF6F0" />
            <Path d="M262 256 Q272 248 282 256 V260 H262 Z" fill="#84C686" />
            <Circle cx="276" cy="244" r="3" fill="#F6C744" />
          </G>
        )}

        {equippedDecor.right === 'snow_globe' && (
          <G>
            <Ellipse cx="272" cy="264" rx="17" ry="3" fill="rgba(38, 26, 18, 0.22)" />
            {isEvening && (
              <Circle cx="272" cy="242" r="24" fill="#CBEBFF" opacity={0.25} />
            )}
            <Rect x="259" y="256" width="26" height="8" rx="3" fill="#8B634A" stroke="#5A3E2D" strokeWidth={1.3} />
            <Circle
              cx="272"
              cy="242"
              r="16"
              fill="rgba(218, 240, 255, 0.72)"
              stroke="#FFFFFF"
              strokeWidth={1.6}
            />
            <Polygon points="272,232 265,250 279,250" fill="#529A67" />
            <Circle cx="266" cy="238" r="1.3" fill="#FFFFFF" />
            <Circle cx="277" cy="236" r="1.5" fill="#FFFFFF" />
            <Circle cx="275" cy="244" r="1.2" fill="#FFFFFF" />
          </G>
        )}

        {/* Hanging Top Decor (Đèn đom đóm / Chuông gió / Dây thường xuân) */}
        {equippedDecor.top === 'fairy_lights' && (
          <G>
            <Path
              d="M54 46 Q118 68 180 50 Q242 68 306 46"
              stroke="#6E665C"
              strokeWidth={1.2}
              fill="none"
            />
            {[
              { x: 76, y: 55 },
              { x: 108, y: 60 },
              { x: 142, y: 58 },
              { x: 180, y: 50 },
              { x: 218, y: 58 },
              { x: 252, y: 60 },
              { x: 284, y: 55 },
            ].map((b, i) => (
              <G key={i}>
                <Circle
                  cx={b.x}
                  cy={b.y}
                  r={isEvening ? 9 : 5.5}
                  fill="#FFE38A"
                  opacity={isEvening ? 0.36 : 0.22}
                />
                <Circle
                  cx={b.x}
                  cy={b.y}
                  r={2.8}
                  fill="#FFF4C2"
                  stroke="#E8B94A"
                  strokeWidth={0.9}
                />
              </G>
            ))}
          </G>
        )}

        {equippedDecor.top === 'hanging_ivy' && (
          <G>
            {/* Left trailing botanical vine */}
            <Path d="M64 42 Q68 68 62 96" stroke="#4D8B55" strokeWidth={1.6} fill="none" />
            <Ellipse cx="58" cy="54" rx="5.5" ry="3.2" fill="#6BB373" stroke="#3F7847" strokeWidth={0.9} />
            <Ellipse cx="70" cy="64" rx="5.5" ry="3.2" fill="#7CC482" stroke="#3F7847" strokeWidth={0.9} />
            <Ellipse cx="59" cy="76" rx="5" ry="3" fill="#6BB373" stroke="#3F7847" strokeWidth={0.9} />
            <Ellipse cx="68" cy="87" rx="4.5" ry="2.8" fill="#8CD290" stroke="#3F7847" strokeWidth={0.9} />
            {/* Right trailing botanical vine */}
            <Path d="M294 42 Q288 70 296 102" stroke="#4D8B55" strokeWidth={1.6} fill="none" />
            <Ellipse cx="288" cy="54" rx="5.5" ry="3.2" fill="#7CC482" stroke="#3F7847" strokeWidth={0.9} />
            <Ellipse cx="298" cy="66" rx="5.5" ry="3.2" fill="#6BB373" stroke="#3F7847" strokeWidth={0.9} />
            <Ellipse cx="287" cy="79" rx="5" ry="3" fill="#8CD290" stroke="#3F7847" strokeWidth={0.9} />
            <Ellipse cx="299" cy="91" rx="4.5" ry="2.8" fill="#6BB373" stroke="#3F7847" strokeWidth={0.9} />
          </G>
        )}

        {equippedDecor.top === 'wind_chime' && (
          <G>
            <Line x1="276" y1="42" x2="276" y2="56" stroke="#8C99A0" strokeWidth={1.4} />
            <Path
              d="M266 68 C266 58 271 54 276 54 C281 54 286 58 286 68 Z"
              fill="rgba(196, 232, 250, 0.85)"
              stroke="#5A8EA8"
              strokeWidth={1.4}
            />
            <Line x1="276" y1="68" x2="276" y2="86" stroke="#7A8A94" strokeWidth={1.2} />
            <Rect
              x="272"
              y="84"
              width="8"
              height="16"
              rx="1.5"
              fill="#FCE4C8"
              stroke="#C49A6C"
              strokeWidth={1.1}
            />
          </G>
        )}
      </Svg>

      {/* Layer 3: Interactive Plant sitting directly on the Sill */}
      <View style={styles.plantSlot}>
        {speech && (
          <View style={styles.speechBubble}>
            <Text style={styles.speechText}>{speech}</Text>
            <View style={styles.speechTail} />
          </View>
        )}
        <Pressable
          accessibilityLabel="Xoa đầu cây"
          onPress={handlePetPlant}
        >
          <PlantIllustration
            stage={stage}
            hasSeed={hasPlantedSeed}
            flower={flower}
            potStyle={potStyle}
            happy={happy || petHappy}
            petTrigger={petCount}
            windStrength={windStrength}
          />
        </Pressable>
      </View>

      {/* Layer 4: Soft Gradient Shimmering Sun Shafts (clipped strictly inside the window below the awning) */}
      {!isOvercast && !isEvening && (
        <Animated.View
          pointerEvents="none"
          style={[styles.shaftLayer, { opacity: shaftOpacity }]}
        >
          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 360 350"
            preserveAspectRatio="none"
          >
            <Defs>
              <ClipPath id="windowSunClip">
                <Rect x="54" y="94" width="252" height="174" />
              </ClipPath>
              <LinearGradient id="shaftGrad" x1="0" y1="0" x2="0.45" y2="1">
                <Stop offset="0" stopColor="#FFF8D2" stopOpacity="0.34" />
                <Stop offset="0.6" stopColor="#FFF8D2" stopOpacity="0.12" />
                <Stop offset="1" stopColor="#FFF8D2" stopOpacity="0" />
              </LinearGradient>
            </Defs>
            <G clipPath="url(#windowSunClip)">
              <Polygon points="56,94 114,94 214,268 148,268" fill="url(#shaftGrad)" />
              <Polygon points="128,94 164,94 268,268 228,268" fill="url(#shaftGrad)" />
            </G>
          </Svg>
        </Animated.View>
      )}

      <View pointerEvents="none" style={styles.motesLayer}>
        {MOTES_CONFIG.map((m, idx) => (
          <FloatingMote
            key={idx}
            left={m.left}
            top={m.top}
            delay={m.delay}
            duration={m.duration}
          />
        ))}
      </View>

      {/* Layer 5: Interactive Care & Seeding Action Animations */}
      {fx === 'water' && <WateringCanAction />}
      {fx === 'fertilizer' && <FertilizerBagAction />}
      {fx === 'plant' && <SeedPlantAction />}

      {(fx === 'water' || fx === 'fertilizer') && (
        <View pointerEvents="none" style={styles.rainLayer}>
          {DROP_CONFIG.map((d, idx) => (
            <RainDrop
              key={`${fx}-${idx}`}
              leftPct={d.leftPct}
              delay={d.delay}
              isFertilizer={fx === 'fertilizer'}
            />
          ))}
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  windowOuter: {
    width: '100%',
    maxWidth: 360,
    aspectRatio: 360 / 350,
    alignSelf: 'center',
    borderRadius: 26,
    overflow: 'hidden',
    position: 'relative',
    marginTop: 4,
    borderWidth: 2,
    borderColor: '#E3EBE6',
    shadowColor: '#2C3E35',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 4,
  },
  butterfly: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  speechBubble: {
    position: 'absolute',
    top: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#CFE3D7',
    zIndex: 8,
    shadowColor: '#2C3E35',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  speechText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1F2E28',
  },
  speechTail: {
    position: 'absolute',
    bottom: -6,
    alignSelf: 'center',
    width: 10,
    height: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderRightWidth: 1.5,
    borderBottomWidth: 1.5,
    borderColor: '#CFE3D7',
    transform: [{ rotate: '45deg' }],
  },
  absFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  glass: {
    position: 'absolute',
    left: '13.89%',
    top: '11.43%',
    width: '72.22%',
    height: '63.43%',
    overflow: 'hidden',
    zIndex: 0,
  },
  raysSpinner: {
    position: 'absolute',
    left: -115,
    top: -120,
    width: 350,
    height: 350,
  },
  cloud: {
    position: 'absolute',
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  cloudPuffLeft: {
    position: 'absolute',
    left: 12,
    top: -16,
    backgroundColor: '#FFFFFF',
  },
  cloudPuffRight: {
    position: 'absolute',
    right: 12,
    top: -10,
    backgroundColor: '#FFFFFF',
  },
  leafParticle: {
    position: 'absolute',
    left: 0,
    width: 11,
    height: 6,
    borderTopLeftRadius: 7,
    borderBottomRightRadius: 7,
    backgroundColor: '#7CC15F',
  },
  petalParticle: {
    position: 'absolute',
    left: 0,
    width: 9,
    height: 7,
    borderRadius: 6,
  },
  snowParticle: {
    position: 'absolute',
    left: 0,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  wallSvg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  plantSlot: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: '22.5%',
    alignItems: 'center',
    zIndex: 2,
  },
  shaftLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 3,
  },
  motesLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 4,
  },
  mote: {
    position: 'absolute',
    width: 4.5,
    height: 4.5,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
  rainLayer: {
    position: 'absolute',
    left: '14%',
    right: '14%',
    top: '11%',
    bottom: '22%',
    zIndex: 5,
    overflow: 'hidden',
  },
  waterDrop: {
    position: 'absolute',
    top: 0,
    width: 8,
    height: 13,
    borderRadius: 6,
    backgroundColor: '#9BD8FF',
  },
  fertilizerDrop: {
    position: 'absolute',
    top: 0,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#A9764F',
  },
  actionToolRight: {
    position: 'absolute',
    right: '17%',
    top: '27%',
    zIndex: 6,
  },
  wateringArmWrap: {
    position: 'absolute',
    right: '4%',
    top: '23%',
    zIndex: 6,
  },
  spoutStreamWrap: {
    position: 'absolute',
    left: -18,
    top: 26,
    zIndex: 5,
  },
  seedDropSlot: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: '34%',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 6,
  },
  seedPuffRing: {
    position: 'absolute',
    width: 44,
    height: 14,
    borderRadius: 22,
    borderWidth: 2.5,
    borderColor: '#7CC96B',
    backgroundColor: 'rgba(242, 212, 155, 0.35)',
  },
  ambientRainDrop: {
    position: 'absolute',
    top: 0,
    width: 1.8,
    borderRadius: 2,
    backgroundColor: 'rgba(232, 245, 255, 0.88)',
  },
  lightningOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF',
  },
  mistBand: {
    position: 'absolute',
    left: -10,
    right: -10,
    height: 36,
    borderRadius: 24,
    backgroundColor: 'rgba(242, 248, 252, 0.75)',
  },
});
