import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { Ellipse, G, Path, Rect } from 'react-native-svg';
import { Season, WindStrength } from '../../../constants/game';
import { soundEngine } from '../../../services/soundEngine';

const USE_NATIVE = Platform.OS !== 'web';
const AnimatedPath = Animated.createAnimatedComponent(Path);

export const AMBIENT_RAIN_DROPS = Array.from({ length: 18 }, (_, i) => ({
  leftPct: (i * 5.6 + (i % 3) * 1.4) % 98,
  delay: (i % 6) * 140,
  duration: 620 + (i % 4) * 90,
}));


export const WIND_PATHS = [
  'M-10 56 C40 24 86 88 136 54 S212 30 214 54 S192 80 182 62',
  'M-10 104 C50 72 96 136 156 100 S236 72 238 98 S214 122 202 104',
  'M-10 150 C44 124 100 176 160 146 S232 128 232 150 S212 168 204 154',
];

export const MOTES_CONFIG = [
  { left: 20, top: 36, delay: 0, duration: 5200 },
  { left: 34, top: 54, delay: 900, duration: 6000 },
  { left: 45, top: 39, delay: 1700, duration: 5600 },
  { left: 58, top: 61, delay: 500, duration: 6400 },
  { left: 68, top: 43, delay: 2200, duration: 5400 },
  { left: 77, top: 57, delay: 1300, duration: 6100 },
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
    let thunderTimer: ReturnType<typeof setTimeout> | null = null;

    const triggerStrike = () => {
      if (!active) return;
      setVariant((v) => (v + 1) % 3);
      flashAnim.setValue(0);
      boltAnim.setValue(0);

      // Distant thunder arrives ~180ms after the visual lightning flash
      if (thunderTimer) clearTimeout(thunderTimer);
      thunderTimer = setTimeout(() => {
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
      if (thunderTimer) clearTimeout(thunderTimer);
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


export const MemoCuteButterfly = React.memo(CuteButterfly);
export const MemoAmbientRainStreak = React.memo(AmbientRainStreak);
export const MemoLightningFlash = React.memo(LightningFlash);
export const MemoDriftingCloud = React.memo(DriftingCloud);
export const MemoSeasonalParticle = React.memo(SeasonalParticle);
export const MemoFloatingMote = React.memo(FloatingMote);
export const MemoWindRibbon = React.memo(WindRibbon);

export {
  MemoCuteButterfly as CuteButterfly,
  MemoAmbientRainStreak as AmbientRainStreak,
  MemoLightningFlash as LightningFlash,
  MemoDriftingCloud as DriftingCloud,
  MemoSeasonalParticle as SeasonalParticle,
  MemoFloatingMote as FloatingMote,
  MemoWindRibbon as WindRibbon,
};

const styles = StyleSheet.create({
  absFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  butterfly: {
    position: 'absolute',
    left: 0,
    top: 0,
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
  mote: {
    position: 'absolute',
    width: 4.5,
    height: 4.5,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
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
});
