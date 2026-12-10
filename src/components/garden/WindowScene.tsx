import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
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
  WindStrength,
} from '../../constants/game';
import { WeatherCondition } from '../../hooks/useRealtimeWeather';
import { soundEngine } from '../../services/soundEngine';
import { useTheme } from '../../theme/tokens';
import { ActionFx, PlantStage } from '../../types/game';
import { PlantIllustration } from './PlantIllustration';

const PET_LINES = [
  'Nắng hôm nay dễ chịu quá ☀️',
  'Cảm ơn bạn đã ghé thăm 🌿',
  'Mình đang lớn thêm một chút 🌱',
  'Cho mình chút nước nhé 💧',
  'Trời hôm nay mát mẻ ghê 🍃',
];

function CuteButterfly() {
  const flightAnim = useRef(new Animated.Value(0)).current;
  const wingAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const flight = Animated.loop(
      Animated.timing(flightAnim, {
        toValue: 1,
        duration: 14000,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: USE_NATIVE,
      })
    );
    const wing = Animated.loop(
      Animated.sequence([
        Animated.timing(wingAnim, {
          toValue: 1,
          duration: 180,
          useNativeDriver: USE_NATIVE,
        }),
        Animated.timing(wingAnim, {
          toValue: 0,
          duration: 180,
          useNativeDriver: USE_NATIVE,
        }),
      ])
    );
    flight.start();
    wing.start();
    return () => {
      flight.stop();
      wing.stop();
    };
  }, [flightAnim, wingAnim]);

  const translateX = flightAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [-24, 210, 290],
  });
  const translateY = flightAnim.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [118, 86, 126, 92, 108],
  });
  const wingScaleX = wingAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.52],
  });
  const opacity = flightAnim.interpolate({
    inputRange: [0, 0.08, 0.9, 1],
    outputRange: [0, 0.95, 0.95, 0],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.butterfly,
        {
          opacity,
          transform: [{ translateX }, { translateY }, { scaleX: wingScaleX }],
        },
      ]}
    >
      <Svg width="22" height="18" viewBox="0 0 24 20">
        <Ellipse cx="7" cy="8" rx="6" ry="5" fill="#FFE07D" stroke="#F0A848" strokeWidth={1} />
        <Ellipse cx="17" cy="8" rx="6" ry="5" fill="#FFE07D" stroke="#F0A848" strokeWidth={1} />
        <Ellipse cx="8" cy="14" rx="4" ry="3.5" fill="#F2B857" />
        <Ellipse cx="16" cy="14" rx="4" ry="3.5" fill="#F2B857" />
        <Rect x="11" y="5" width="2" height="10" rx="1" fill="#5A4036" />
      </Svg>
    </Animated.View>
  );
}

interface WindowSceneProps {
  stage: PlantStage;
  flower: DigitalGiftItem;
  potStyle: PotStyle;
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

function WateringCanAction() {
  const enterAnim = useRef(new Animated.Value(0)).current;
  const tiltAnim = useRef(new Animated.Value(0)).current;
  const streamAnim = useRef(new Animated.Value(0)).current;
  const bobAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    enterAnim.setValue(0);
    tiltAnim.setValue(0);
    streamAnim.setValue(0);
    bobAnim.setValue(0);

    const bobLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bobAnim, {
          toValue: 1,
          duration: 360,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE,
        }),
        Animated.timing(bobAnim, {
          toValue: 0,
          duration: 360,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE,
        }),
      ])
    );

    const streamLoop = Animated.loop(
      Animated.timing(streamAnim, {
        toValue: 1,
        duration: 520,
        easing: Easing.linear,
        useNativeDriver: USE_NATIVE,
      })
    );

    bobLoop.start();
    streamLoop.start();

    Animated.sequence([
      // 1. Glide arm & can smoothly into frame
      Animated.timing(enterAnim, {
        toValue: 1,
        duration: 360,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE,
      }),
      // 2. Smooth tilt forward to pour
      Animated.timing(tiltAnim, {
        toValue: 1,
        duration: 240,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: USE_NATIVE,
      }),
      // 3. Hold pouring smoothly
      Animated.delay(820),
      // 4. Tilt back upright
      Animated.timing(tiltAnim, {
        toValue: 0,
        duration: 220,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: USE_NATIVE,
      }),
      // 5. Glide arm smoothly out of frame
      Animated.timing(enterAnim, {
        toValue: 0,
        duration: 280,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: USE_NATIVE,
      }),
    ]).start();

    return () => {
      bobLoop.stop();
      streamLoop.stop();
    };
  }, [bobAnim, enterAnim, streamAnim, tiltAnim]);

  const translateX = enterAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [64, 0],
  });
  const enterY = enterAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-10, 0],
  });
  const bobY = bobAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 4],
  });
  const rotate = tiltAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['6deg', '-26deg'],
  });
  const streamOpacity = tiltAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0.3, 0.95],
  });
  const streamDropY = streamAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 34],
  });
  const streamDropX = streamAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -14],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.wateringArmWrap,
        {
          opacity: enterAnim,
          transform: [
            { translateX },
            { translateY: enterY },
            { translateY: bobY },
            { rotate },
          ],
        },
      ]}
    >
      {/* Animated pouring water droplets emerging from the spout */}
      <Animated.View
        style={[
          styles.spoutStreamWrap,
          {
            opacity: streamOpacity,
            transform: [{ translateX: streamDropX }, { translateY: streamDropY }],
          },
        ]}
      >
        <Svg width={36} height={54} viewBox="0 0 36 54" fill="none">
          <Path
            d="M28 4 Q20 18 14 32"
            stroke="#9BD8FF"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeDasharray="4 6"
          />
          <Path
            d="M32 8 Q26 22 22 38"
            stroke="#C7ECFF"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeDasharray="3 6"
          />
          <Circle cx="16" cy="24" r="2.2" fill="#9BD8FF" />
          <Circle cx="10" cy="40" r="2.5" fill="#BCE6FF" />
          <Circle cx="20" cy="46" r="2" fill="#9BD8FF" />
        </Svg>
      </Animated.View>

      {/* Illustrated Arm + Hand gripping Watering Can */}
      <Svg width={132} height={82} viewBox="0 0 132 82" fill="none">
        {/* Back handle loop */}
        <Path
          d="M54 30 C68 24 76 42 62 50"
          stroke="#4893C7"
          strokeWidth={4.5}
          strokeLinecap="round"
        />

        {/* Spout */}
        <Path
          d="M30 43 L10 28 L14 22 L34 34 Z"
          fill="#6EB8EA"
          stroke="#2C4F6B"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        {/* Spout rose head */}
        <Ellipse
          cx="10"
          cy="24"
          rx="4.2"
          ry="7.5"
          transform="rotate(34 10 24)"
          fill="#B4E2FC"
          stroke="#2C4F6B"
          strokeWidth={1.8}
        />

        {/* Watering Can Body */}
        <Rect
          x="28"
          y="28"
          width="32"
          height="28"
          rx="8"
          fill="#84CBF5"
          stroke="#2C4F6B"
          strokeWidth={2}
        />
        {/* Top opening rim */}
        <Ellipse cx="44" cy="28" rx="11" ry="3.2" fill="#5CA8DC" stroke="#2C4F6B" strokeWidth={1.6} />
        {/* Soft glossy highlight */}
        <Rect x="33" y="34" width="7" height="16" rx="3.5" fill="#FFFFFF" opacity={0.38} />

        {/* Forearm (warm skin tone) extending from right */}
        <Path
          d="M72 34 L106 24 L110 42 L74 48 Z"
          fill="#F5CCB0"
          stroke="#5A4236"
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        {/* Subtle forearm underside shading */}
        <Path
          d="M75 43 L108 36 L110 42 L74 48 Z"
          fill="#E5B596"
          opacity={0.65}
        />

        {/* Cozy Sage-Cream Long Sleeve & Folded Cuff */}
        <Path
          d="M98 20 L132 10 L132 42 L104 46 Z"
          fill="#DCECE2"
          stroke="#3E5C4E"
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        <Path
          d="M96 21 L104 19 L109 45 L101 47 Z"
          fill="#C5DFD0"
          stroke="#3E5C4E"
          strokeWidth={1.7}
          strokeLinejoin="round"
        />

        {/* Hand & Curled Fingers gripping the Can Handle */}
        <Path
          d="M65 32 C69 29 76 30 78 36 C80 42 76 49 69 49 C64 49 61 45 62 39 C62 35 63 33 65 32 Z"
          fill="#F5CCB0"
          stroke="#5A4236"
          strokeWidth={1.8}
        />
        {/* Thumb wrapping over top of handle */}
        <Ellipse
          cx="67"
          cy="33"
          rx="5.5"
          ry="3.2"
          transform="rotate(-14 67 33)"
          fill="#F8D6BE"
          stroke="#5A4236"
          strokeWidth={1.6}
        />
        {/* Finger crease lines */}
        <Path
          d="M64 38.5 H71 M64 43 H70.5"
          stroke="#B58367"
          strokeWidth={1.3}
          strokeLinecap="round"
        />
      </Svg>
    </Animated.View>
  );
}

function FertilizerBagAction() {
  const anim = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    anim.setValue(0);
    shake.setValue(0);
    Animated.parallel([
      Animated.sequence([
        Animated.timing(anim, {
          toValue: 1,
          duration: 280,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE,
        }),
        Animated.delay(1020),
        Animated.timing(anim, {
          toValue: 0,
          duration: 280,
          useNativeDriver: USE_NATIVE,
        }),
      ]),
      Animated.loop(
        Animated.sequence([
          Animated.timing(shake, { toValue: 1, duration: 140, useNativeDriver: USE_NATIVE }),
          Animated.timing(shake, { toValue: -1, duration: 140, useNativeDriver: USE_NATIVE }),
        ]),
        { iterations: 4 }
      ),
    ]).start();
  }, [anim, shake]);

  const rotate = shake.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-22deg', '-34deg'],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.actionToolRight,
        {
          opacity: anim,
          transform: [{ rotate }],
        },
      ]}
    >
      <Svg width={68} height={68} viewBox="0 0 68 68" fill="none">
        {/* Kraft fertilizer pouch */}
        <Path
          d="M18 14 H50 L54 52 C54 56 50 58 46 58 H22 C18 58 14 56 14 52 Z"
          fill="#E8C68F"
          stroke="#5C4428"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <Rect x="16" y="10" width="36" height="8" rx="3" fill="#D5AD6F" stroke="#5C4428" strokeWidth={1.8} />
        {/* Green leaf emblem */}
        <Path
          d="M27 42 C27 32 33 28 41 27 C40 36 35 42 27 42 Z"
          fill="#6FBF5C"
          stroke="#2C4A28"
          strokeWidth={1.6}
        />
        {/* Nutrient sparkles */}
        <Circle cx="10" cy="44" r="3" fill="#A67648" />
        <Circle cx="6" cy="54" r="2.5" fill="#7CC96B" />
        <Circle cx="14" cy="60" r="2.8" fill="#F2C14E" />
      </Svg>
    </Animated.View>
  );
}

function SeedPlantAction() {
  const dropAnim = useRef(new Animated.Value(0)).current;
  const puffAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    dropAnim.setValue(0);
    puffAnim.setValue(0);
    Animated.sequence([
      Animated.timing(dropAnim, {
        toValue: 1,
        duration: 620,
        easing: Easing.in(Easing.quad),
        useNativeDriver: USE_NATIVE,
      }),
      Animated.timing(puffAnim, {
        toValue: 1,
        duration: 680,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE,
      }),
    ]).start();
  }, [dropAnim, puffAnim]);

  const seedY = dropAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-78, 12],
  });
  const seedOpacity = dropAnim.interpolate({
    inputRange: [0, 0.85, 1],
    outputRange: [1, 1, 0],
  });
  const puffScale = puffAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 1.7],
  });
  const puffOpacity = puffAnim.interpolate({
    inputRange: [0, 0.25, 1],
    outputRange: [0, 0.9, 0],
  });

  return (
    <View pointerEvents="none" style={styles.seedDropSlot}>
      <Animated.View
        style={{
          opacity: seedOpacity,
          transform: [{ translateY: seedY }],
        }}
      >
        <Svg width={26} height={26} viewBox="0 0 28 28">
          <Path
            d="M14 4 C8 10 8 20 14 23 C20 20 20 10 14 4 Z"
            fill="#F2D49B"
            stroke="#8B6A44"
            strokeWidth={1.8}
          />
          <Circle cx="12" cy="12" r="1.8" fill="#FFFFFF" opacity={0.7} />
        </Svg>
      </Animated.View>

      <Animated.View
        style={[
          styles.seedPuffRing,
          {
            opacity: puffOpacity,
            transform: [{ scale: puffScale }],
          },
        ]}
      />
    </View>
  );
}

const AMBIENT_RAIN_DROPS = Array.from({ length: 18 }, (_, i) => ({
  leftPct: (i * 5.6 + (i % 3) * 1.4) % 98,
  delay: (i % 6) * 140,
  duration: 620 + (i % 4) * 90,
}));

function AmbientRainStreak({
  leftPct,
  delay,
  duration,
  heavy,
}: {
  leftPct: number;
  delay: number;
  duration: number;
  heavy: boolean;
}) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;
    const timer = setTimeout(() => {
      loop = Animated.loop(
        Animated.timing(anim, {
          toValue: 1,
          duration,
          easing: Easing.linear,
          useNativeDriver: USE_NATIVE,
        })
      );
      loop.start();
    }, delay);

    return () => {
      clearTimeout(timer);
      loop?.stop();
    };
  }, [anim, delay, duration]);

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [-24, 240],
  });
  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [heavy ? 32 : 18, heavy ? -34 : -22],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.ambientRainDrop,
        {
          left: `${leftPct}%`,
          height: heavy ? 24 : 18,
          opacity: heavy ? 0.78 : 0.6,
          transform: [
            { translateY },
            { translateX },
            { rotate: heavy ? '24deg' : '18deg' },
          ],
        },
      ]}
    />
  );
}

function LightningFlash() {
  const flashAnim = useRef(new Animated.Value(0)).current;
  const boltAnim = useRef(new Animated.Value(0)).current;
  const [variant, setVariant] = useState(0);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const triggerStrike = () => {
      if (!active) return;
      setVariant((v) => (v + 1) % 3);
      flashAnim.setValue(0);
      boltAnim.setValue(0);

      // Distant thunder arrives ~180ms after the visual lightning flash
      setTimeout(() => {
        if (active) soundEngine.playThunder();
      }, 180);

      Animated.parallel([
        Animated.sequence([
          Animated.timing(flashAnim, {
            toValue: 0.45,
            duration: 60,
            useNativeDriver: USE_NATIVE,
          }),
          Animated.timing(flashAnim, {
            toValue: 0.05,
            duration: 90,
            useNativeDriver: USE_NATIVE,
          }),
          Animated.timing(flashAnim, {
            toValue: 0.35,
            duration: 55,
            useNativeDriver: USE_NATIVE,
          }),
          Animated.timing(flashAnim, {
            toValue: 0,
            duration: 240,
            useNativeDriver: USE_NATIVE,
          }),
        ]),
        Animated.sequence([
          Animated.timing(boltAnim, {
            toValue: 1,
            duration: 50,
            useNativeDriver: USE_NATIVE,
          }),
          Animated.timing(boltAnim, {
            toValue: 0.2,
            duration: 80,
            useNativeDriver: USE_NATIVE,
          }),
          Animated.timing(boltAnim, {
            toValue: 1,
            duration: 50,
            useNativeDriver: USE_NATIVE,
          }),
          Animated.timing(boltAnim, {
            toValue: 0,
            duration: 260,
            useNativeDriver: USE_NATIVE,
          }),
        ]),
      ]).start(() => {
        if (!active) return;
        timer = setTimeout(triggerStrike, 3600 + Math.round(Math.random() * 2400));
      });
    };

    timer = setTimeout(triggerStrike, 1400);

    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [boltAnim, flashAnim]);

  // Distant horizon bolts tucked far to the left/right behind the far hills
  const mainBolt =
    variant === 0
      ? 'M216 48 L206 78 L214 82 L200 122 L206 125 L196 158'
      : variant === 1
      ? 'M48 50 L58 80 L50 84 L62 120 L56 123 L66 154'
      : 'M234 52 L224 86 L232 90 L218 130 L224 133 L214 160';

  const branchBolt =
    variant === 0
      ? 'M206 78 L194 96 M200 122 L212 136'
      : variant === 1
      ? 'M58 80 L70 98 M62 120 L50 136'
      : 'M224 86 L212 102 M218 130 L206 144';

  return (
    <View pointerEvents="none" style={styles.absFill}>
      {/* Soft distant sky flash */}
      <Animated.View
        style={[styles.lightningOverlay, { opacity: flashAnim }]}
      />
      {/* Thin distant branched lightning bolt behind the far hills */}
      <Animated.View style={[styles.absFill, { opacity: boltAnim }]}>
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 260 222"
          preserveAspectRatio="none"
        >
          {/* Soft atmospheric distant glow */}
          <Path
            d={mainBolt}
            fill="none"
            stroke="#BEE6FF"
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.38}
          />
          <Path
            d={branchBolt}
            fill="none"
            stroke="#BEE6FF"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.28}
          />
          {/* Thin crisp distant bolt core */}
          <Path
            d={mainBolt}
            fill="none"
            stroke="#F4FAFF"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.88}
          />
          <Path
            d={branchBolt}
            fill="none"
            stroke="#EAF6FF"
            strokeWidth={1}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.78}
          />
        </Svg>
      </Animated.View>
    </View>
  );
}

const USE_NATIVE = Platform.OS !== 'web';
const AnimatedPath = Animated.createAnimatedComponent(Path);

const BRICK_PALETTE = [
  '#C8785A',
  '#D08A68',
  '#B96A4E',
  '#D9966F',
  '#C4704F',
  '#CF8363',
];

const RAY_ANGLES = Array.from({ length: 18 }, (_, i) => i * 20);

const WIND_PATHS = [
  'M-10 56 C40 24 86 88 136 54 S212 30 214 54 S192 80 182 62',
  'M-10 104 C50 72 96 136 156 100 S236 72 238 98 S214 122 202 104',
  'M-10 150 C44 124 100 176 160 146 S232 128 232 150 S212 168 204 154',
];

const MOTES_CONFIG = [
  { left: 20, top: 36, delay: 0, duration: 5200 },
  { left: 34, top: 54, delay: 900, duration: 6000 },
  { left: 45, top: 39, delay: 1700, duration: 5600 },
  { left: 58, top: 61, delay: 500, duration: 6400 },
  { left: 68, top: 43, delay: 2200, duration: 5400 },
  { left: 77, top: 57, delay: 1300, duration: 6100 },
];

const DROP_CONFIG = Array.from({ length: 12 }, (_, i) => ({
  leftPct: 16 + i * 6.2,
  delay: (i % 5) * 110,
}));

function DriftingCloud({
  top,
  width,
  duration,
  initialProgress,
  opacity,
  tint = '#FFFFFF',
}: {
  top: number;
  width: number;
  duration: number;
  initialProgress: number;
  opacity: number;
  tint?: string;
}) {
  const anim = useRef(new Animated.Value(initialProgress)).current;

  useEffect(() => {
    let active = true;
    const runFirst = Animated.timing(anim, {
      toValue: 1,
      duration: Math.max(1000, duration * (1 - initialProgress)),
      easing: Easing.linear,
      useNativeDriver: USE_NATIVE,
    });

    let loop: Animated.CompositeAnimation | null = null;
    runFirst.start(({ finished }) => {
      if (!finished || !active) return;
      anim.setValue(0);
      loop = Animated.loop(
        Animated.timing(anim, {
          toValue: 1,
          duration,
          easing: Easing.linear,
          useNativeDriver: USE_NATIVE,
        })
      );
      loop.start();
    });

    return () => {
      active = false;
      runFirst.stop();
      loop?.stop();
    };
  }, [anim, duration, initialProgress]);

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [-width - 20, 300],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.cloud,
        {
          top,
          width,
          opacity,
          backgroundColor: tint,
          transform: [{ translateX }],
        },
      ]}
    >
      <View
        style={[
          styles.cloudPuffLeft,
          {
            width: width * 0.46,
            height: width * 0.46,
            borderRadius: width * 0.23,
            backgroundColor: tint,
          },
        ]}
      />
      <View
        style={[
          styles.cloudPuffRight,
          {
            width: width * 0.34,
            height: width * 0.34,
            borderRadius: width * 0.17,
            backgroundColor: tint,
          },
        ]}
      />
    </Animated.View>
  );
}

function SeasonalParticle({
  startY,
  duration,
  delay,
  season,
  color,
}: {
  startY: number;
  duration: number;
  delay: number;
  season: Season;
  color: string;
}) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    anim.setValue(0);
    let loop: Animated.CompositeAnimation | null = null;
    const timer = setTimeout(() => {
      loop = Animated.loop(
        Animated.timing(anim, {
          toValue: 1,
          duration,
          easing: Easing.linear,
          useNativeDriver: USE_NATIVE,
        })
      );
      loop.start();
    }, delay);

    return () => {
      clearTimeout(timer);
      loop?.stop();
    };
  }, [anim, delay, duration]);

  const isSnow = season === 'winter';
  const isPetal = season === 'spring';

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [-20, 290],
  });
  const translateY = anim.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: isSnow ? [0, 26, 48, 76, 108] : [0, 18, -10, 22, 6],
  });
  const rotate = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', isSnow ? '180deg' : '420deg'],
  });
  const opacity = anim.interpolate({
    inputRange: [0, 0.12, 0.85, 1],
    outputRange: [0, 0.95, 0.95, 0],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        isSnow
          ? styles.snowParticle
          : isPetal
          ? styles.petalParticle
          : styles.leafParticle,
        {
          top: startY,
          backgroundColor: color,
          opacity,
          transform: [{ translateX }, { translateY }, { rotate }],
        },
      ]}
    />
  );
}

function FloatingMote({
  left,
  top,
  delay,
  duration,
}: {
  left: number;
  top: number;
  delay: number;
  duration: number;
}) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;
    const timer = setTimeout(() => {
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1,
            duration: duration / 2,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: USE_NATIVE,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: duration / 2,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: USE_NATIVE,
          }),
        ])
      );
      loop.start();
    }, delay);

    return () => {
      clearTimeout(timer);
      loop?.stop();
    };
  }, [anim, delay, duration]);

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 12],
  });
  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -22],
  });
  const opacity = anim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.18, 0.95, 0.25],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.mote,
        {
          left: `${left}%`,
          top: `${top}%`,
          opacity,
          transform: [{ translateX }, { translateY }],
        },
      ]}
    />
  );
}

function WindRibbon({
  d,
  duration,
  delay,
}: {
  d: string;
  duration: number;
  delay: number;
}) {
  const dashAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;
    const timer = setTimeout(() => {
      loop = Animated.loop(
        Animated.timing(dashAnim, {
          toValue: 1,
          duration,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        })
      );
      loop.start();
    }, delay);

    return () => {
      clearTimeout(timer);
      loop?.stop();
    };
  }, [dashAnim, delay, duration]);

  const strokeDashoffset = dashAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [60, -260],
  });
  const strokeOpacity = dashAnim.interpolate({
    inputRange: [0, 0.15, 0.8, 1],
    outputRange: [0, 0.9, 0.85, 0],
  });

  return (
    <AnimatedPath
      d={d}
      fill="none"
      stroke="#FFFFFF"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeDasharray="48 260"
      strokeDashoffset={strokeDashoffset}
      strokeOpacity={strokeOpacity}
    />
  );
}

function RainDrop({
  leftPct,
  delay,
  isFertilizer,
}: {
  leftPct: number;
  delay: number;
  isFertilizer: boolean;
}) {
  const fallAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fallAnim.setValue(0);
    const timer = setTimeout(() => {
      Animated.timing(fallAnim, {
        toValue: 1,
        duration: 1150,
        easing: Easing.in(Easing.quad),
        useNativeDriver: USE_NATIVE,
      }).start();
    }, delay);
    return () => clearTimeout(timer);
  }, [delay, fallAnim]);

  const translateY = fallAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-16, 250],
  });
  const opacity = fallAnim.interpolate({
    inputRange: [0, 0.15, 0.85, 1],
    outputRange: [0, 0.95, 0.8, 0.15],
  });

  return (
    <Animated.View
      style={[
        isFertilizer ? styles.fertilizerDrop : styles.waterDrop,
        {
          left: `${leftPct}%`,
          opacity,
          transform: [{ translateY }],
        },
      ]}
    />
  );
}

export function WindowScene({
  stage,
  flower,
  potStyle,
  equippedDecor,
  happy,
  fx,
  timeSlot,
  season,
  windStrength,
  weatherCondition,
}: WindowSceneProps) {
  const { colors } = useTheme();
  const slotTheme = CARE_SLOTS.find((s) => s.key === timeSlot) ?? CARE_SLOTS[0];
  const seasonTheme = SEASONS.find((s) => s.key === season) ?? SEASONS[0];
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
    const items: { key: string; x: number; y: number; fill: string }[] = [];
    for (let k = 0; k < 8; k++) {
      const off = (k % 2) * 20;
      for (let j = -1; j < 6; j++) {
        const jj = ((j % 6) + 6) % 6;
        const hash = Math.abs((Math.sin(k * 17.3 + jj * 5.7) * 43758) % 1);
        const fill = BRICK_PALETTE[Math.floor(hash * BRICK_PALETTE.length)];
        items.push({
          key: `${k}-${j}`,
          x: j * 40 + off,
          y: k * 10,
          fill,
        });
      }
    }
    return items;
  }, []);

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
    <View style={[styles.windowOuter, { backgroundColor: colors.wall }]}>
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
                <Stop offset="0" stopColor="#D6CEBB" />
                <Stop offset="1" stopColor="#FAF6EC" />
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
            <Rect width="240" height="80" fill={colors.mortar} />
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
          {/* Room edge vignette for natural indoor depth */}
          <RadialGradient id="wallVignette" cx="50%" cy="46%" r="65%">
            <Stop offset="0.55" stopColor="#000000" stopOpacity="0" />
            <Stop offset="1" stopColor="#2A1B14" stopOpacity="0.24" />
          </RadialGradient>
          {/* Recessed inner jambs */}
          <LinearGradient id="jambLeft" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#D8D1C4" />
            <Stop offset="1" stopColor="#F5F1E8" />
          </LinearGradient>
          <LinearGradient id="jambRight" x1="1" y1="0" x2="0" y2="0">
            <Stop offset="0" stopColor="#CFC6B8" />
            <Stop offset="1" stopColor="#EFEAE0" />
          </LinearGradient>
          <LinearGradient id="jambTop" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#B8AEA0" />
            <Stop offset="1" stopColor="#E6DFD3" />
          </LinearGradient>
          {/* 3D Window Sill Top & Front */}
          <LinearGradient id="sillTopGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#ECE6DA" />
            <Stop offset="1" stopColor="#FFFDF7" />
          </LinearGradient>
          <LinearGradient id="sillFrontGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#F7F3EA" />
            <Stop offset="1" stopColor="#DDD5C7" />
          </LinearGradient>
          <LinearGradient id="sillUnderShadow" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#1E130D" stopOpacity="0.34" />
            <Stop offset="1" stopColor="#1E130D" stopOpacity="0" />
          </LinearGradient>
        </Defs>

        {/* Brick wall with recessed window opening */}
        <G opacity={isDark ? 0.74 : 1}>
          <Path
            fill="url(#brickPat)"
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
        {/* Outer stone trim around opening */}
        <Rect
          x="43"
          y="33"
          width="274"
          height="233"
          fill="none"
          stroke="#F5F2EA"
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

        {/* Sill Decor — Right Slot (Đèn bàn mini / Khung ảnh mini / Quả cầu tuyết) */}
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

        {/* Hanging Top Decor (Chuông gió thủy tinh) */}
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
            flower={flower}
            potStyle={potStyle}
            happy={happy || petHappy}
            petTrigger={petCount}
            windStrength={windStrength}
          />
        </Pressable>
      </View>

      {/* Layer 4: Soft Gradient Shimmering Sun Shafts + Dust Motes */}
      {!isOvercast && (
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
              <LinearGradient id="shaftGrad" x1="0" y1="0" x2="0.4" y2="1">
                <Stop offset="0" stopColor="#FFF8D2" stopOpacity="0.42" />
                <Stop offset="0.65" stopColor="#FFF8D2" stopOpacity="0.14" />
                <Stop offset="1" stopColor="#FFF8D2" stopOpacity="0" />
              </LinearGradient>
            </Defs>
            <Polygon points="20,-10 74,-10 218,320 156,320" fill="url(#shaftGrad)" />
            <Polygon points="104,-10 138,-10 278,310 240,310" fill="url(#shaftGrad)" />
            <Polygon points="172,-10 232,-10 360,275 305,275" fill="url(#shaftGrad)" />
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
}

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
