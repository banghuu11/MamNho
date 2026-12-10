import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

const USE_NATIVE = Platform.OS !== 'web';

export const DROP_CONFIG = Array.from({ length: 12 }, (_, i) => ({
  leftPct: 16 + i * 6.2,
  delay: (i % 5) * 110,
}));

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

export const MemoWateringCanAction = React.memo(WateringCanAction);
export const MemoFertilizerBagAction = React.memo(FertilizerBagAction);
export const MemoSeedPlantAction = React.memo(SeedPlantAction);
export const MemoRainDrop = React.memo(RainDrop);

export {
  MemoWateringCanAction as WateringCanAction,
  MemoFertilizerBagAction as FertilizerBagAction,
  MemoSeedPlantAction as SeedPlantAction,
  MemoRainDrop as RainDrop,
};

const styles = StyleSheet.create({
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
});
