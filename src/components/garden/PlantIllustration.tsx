import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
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
import { DigitalGiftItem, POT_STYLES, PotStyle, WindStrength } from '../../constants/game';
import { PlantStage } from '../../types/game';

interface PlantIllustrationProps {
  stage: PlantStage;
  hasSeed?: boolean;
  flower?: DigitalGiftItem;
  potStyle?: PotStyle;
  happy?: boolean;
  petTrigger?: number;
  windStrength?: WindStrength;
  scale?: number;
}

const WIND_PROFILES: Record<
  WindStrength,
  { minDeg: string; maxDeg: string; duration: number; gustMidDeg: string }
> = {
  calm: { minDeg: '-2deg', gustMidDeg: '0.8deg', maxDeg: '2.5deg', duration: 2200 },
  breezy: { minDeg: '-1deg', gustMidDeg: '3deg', maxDeg: '6deg', duration: 1350 },
  strong: { minDeg: '3.5deg', gustMidDeg: '8.5deg', maxDeg: '12deg', duration: 640 },
  gale: { minDeg: '6deg', gustMidDeg: '13deg', maxDeg: '17deg', duration: 380 },
};

const USE_NATIVE = Platform.OS !== 'web';

interface BotanicalLeafProps {
  x: number;
  y: number;
  side: 'left' | 'right';
  size?: number;
  angle?: number;
  tone?: 'light' | 'mid' | 'deep';
}

function BotanicalLeaf({
  x,
  y,
  side,
  size = 1,
  angle = 0,
  tone = 'mid',
}: BotanicalLeafProps) {
  const dir = side === 'left' ? -1 : 1;
  const fill =
    tone === 'light' ? '#8BE072' : tone === 'deep' ? '#5FB54C' : '#74CE5E';
  const vein = tone === 'light' ? '#C2F4AE' : '#A6E692';

  return (
    <G transform={`translate(${x}, ${y}) rotate(${angle}) scale(${dir * size}, ${size})`}>
      {/* Organic teardrop botanical leaf */}
      <Path
        d="M0 0 C8 -13 24 -16 36 -8 C28 5 11 10 0 0 Z"
        fill={fill}
        stroke="#3E8036"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      {/* Soft top highlight */}
      <Path
        d="M4 -2 C11 -10 22 -12 31 -7"
        fill="none"
        stroke={vein}
        strokeWidth={1.4}
        strokeLinecap="round"
        opacity={0.75}
      />
      {/* Central midrib vein */}
      <Path
        d="M1 0 C11 -4 21 -6 30 -7.5"
        fill="none"
        stroke="#4D9442"
        strokeWidth={1.2}
        strokeLinecap="round"
      />
    </G>
  );
}

export function PlantIllustration({
  stage,
  hasSeed = true,
  flower,
  potStyle = 'terracotta',
  happy = false,
  petTrigger = 0,
  windStrength = 'calm',
  scale = 1,
}: PlantIllustrationProps) {
  const potTheme = POT_STYLES.find((p) => p.key === potStyle) ?? POT_STYLES[0];
  const swayAnim = useRef(new Animated.Value(0)).current;
  const bounceX = useRef(new Animated.Value(1)).current;
  const bounceY = useRef(new Animated.Value(1)).current;
  const sparkleAnim = useRef(new Animated.Value(0)).current;
  const [blinking, setBlinking] = useState(false);
  const [showSparkles, setShowSparkles] = useState(false);

  const windProfile = WIND_PROFILES[windStrength];

  useEffect(() => {
    swayAnim.setValue(0);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(swayAnim, {
          toValue: 1,
          duration: windProfile.duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE,
        }),
        Animated.timing(swayAnim, {
          toValue: 0.45,
          duration: Math.round(windProfile.duration * 0.55),
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE,
        }),
        Animated.timing(swayAnim, {
          toValue: 0.92,
          duration: Math.round(windProfile.duration * 0.45),
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE,
        }),
        Animated.timing(swayAnim, {
          toValue: 0,
          duration: windProfile.duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [swayAnim, windProfile.duration]);

  useEffect(() => {
    let blinkTimeout: ReturnType<typeof setTimeout> | null = null;
    const interval = setInterval(() => {
      setBlinking(true);
      blinkTimeout = setTimeout(() => setBlinking(false), 160);
    }, 3800);
    return () => {
      clearInterval(interval);
      if (blinkTimeout) clearTimeout(blinkTimeout);
    };
  }, []);

  useEffect(() => {
    if (!happy && petTrigger === 0) return;

    setShowSparkles(true);
    sparkleAnim.setValue(0);

    Animated.parallel([
      Animated.sequence([
        Animated.parallel([
          Animated.timing(bounceX, {
            toValue: 1.07,
            duration: 120,
            useNativeDriver: USE_NATIVE,
          }),
          Animated.timing(bounceY, {
            toValue: 0.93,
            duration: 120,
            useNativeDriver: USE_NATIVE,
          }),
        ]),
        Animated.parallel([
          Animated.timing(bounceX, {
            toValue: 0.97,
            duration: 140,
            useNativeDriver: USE_NATIVE,
          }),
          Animated.timing(bounceY, {
            toValue: 1.05,
            duration: 140,
            useNativeDriver: USE_NATIVE,
          }),
        ]),
        Animated.parallel([
          Animated.timing(bounceX, {
            toValue: 1,
            duration: 150,
            useNativeDriver: USE_NATIVE,
          }),
          Animated.timing(bounceY, {
            toValue: 1,
            duration: 150,
            useNativeDriver: USE_NATIVE,
          }),
        ]),
      ]),
      Animated.timing(sparkleAnim, {
        toValue: 1,
        duration: 1050,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE,
      }),
    ]).start(({ finished }) => {
      if (finished) setShowSparkles(false);
    });
  }, [happy, petTrigger, bounceX, bounceY, sparkleAnim]);

  const rotate = swayAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [windProfile.minDeg, windProfile.gustMidDeg, windProfile.maxDeg],
  });

  const sparkleY = sparkleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -44],
  });

  const sparkleOpacity = sparkleAnim.interpolate({
    inputRange: [0, 0.2, 0.75, 1],
    outputRange: [0, 1, 0.85, 0],
  });

  const renderPlantFoliage = () => {
    if (!hasSeed) {
      return null;
    }

    if (stage === 0) {
      return (
        <G>
          {/* Seed peeking out of static soil */}
          <Path
            d="M93 158 C93 151 98 147 102 149 C106 151 107 156 104 159 C101 162 93 161 93 158 Z"
            fill="#EED09D"
            stroke="#8B6A44"
            strokeWidth={1.3}
          />
          <Circle cx="97.5" cy="153.5" r="1.4" fill="#FFFFFF" opacity={0.7} />
        </G>
      );
    }

    if (stage === 1) {
      return (
        <G>
          {/* Tapered curved baby stem */}
          <Path
            d="M98 162 Q95 142 100 120 Q103 142 102 162 Z"
            fill="#56A048"
            stroke="#3E8036"
            strokeWidth={1.2}
          />
          <BotanicalLeaf x={99} y={122} side="left" size={0.95} angle={-12} tone="mid" />
          <BotanicalLeaf x={101} y={121} side="right" size={1.0} angle={14} tone="light" />
        </G>
      );
    }

    if (stage === 2) {
      return (
        <G>
          {/* Graceful tapered S-curve stem */}
          <Path
            d="M97 162 Q92 128 99 92 Q103 128 103 162 Z"
            fill="#56A048"
            stroke="#3E8036"
            strokeWidth={1.2}
          />
          {/* Lower fuller leaves */}
          <BotanicalLeaf x={96} y={136} side="left" size={1.15} angle={-8} tone="deep" />
          <BotanicalLeaf x={102} y={126} side="right" size={1.15} angle={10} tone="mid" />
          {/* Upper fresh leaves */}
          <BotanicalLeaf x={97} y={108} side="left" size={0.95} angle={-18} tone="mid" />
          <BotanicalLeaf x={101} y={100} side="right" size={0.92} angle={18} tone="light" />
          {/* Cute folded baby shoot at the top (no blunt pole!) */}
          <Path
            d="M99 94 C94 84 97 74 101 72 C104 78 104 88 99 94 Z"
            fill="#98E87E"
            stroke="#3E8036"
            strokeWidth={1.3}
            strokeLinejoin="round"
          />
          <Path
            d="M99 92 C103 85 106 81 107 77 C103 78 100 84 99 92 Z"
            fill="#74CE5E"
            stroke="#3E8036"
            strokeWidth={1.1}
            strokeLinejoin="round"
          />
        </G>
      );
    }

    const petal = flower?.petalColor ?? '#FFFFFF';
    const accent = flower?.petalAccent ?? '#F0ECE3';
    const center = flower?.centerColor ?? '#F6C744';
    const shape = flower?.shape ?? 'daisy';

    if (stage === 3) {
      return (
        <G>
          {/* Lush tapered stem */}
          <Path
            d="M96.5 162 Q91 118 100 72 Q105 118 103.5 162 Z"
            fill="#56A048"
            stroke="#3E8036"
            strokeWidth={1.2}
          />
          <BotanicalLeaf x={96} y={138} side="left" size={1.2} angle={-6} tone="deep" />
          <BotanicalLeaf x={102} y={126} side="right" size={1.2} angle={8} tone="mid" />
          <BotanicalLeaf x={96} y={108} side="left" size={1.0} angle={-16} tone="mid" />
          <BotanicalLeaf x={102} y={98} side="right" size={0.98} angle={16} tone="light" />

          {/* Plump layered flower bud tinted by the planted flower */}
          <Path
            d="M100 40 C88 46 86 64 100 72 C114 64 112 46 100 40 Z"
            fill={petal}
            stroke={accent}
            strokeWidth={1.5}
          />
          <Path
            d="M100 40 C95 48 94 60 100 70"
            fill="none"
            stroke={accent}
            strokeWidth={1.4}
          />
          {/* Pointed green sepals cupping the bud */}
          <Path
            d="M87 60 Q93 74 100 75 Q107 74 113 60 Q105 68 100 62 Q95 68 87 60 Z"
            fill="#66BC54"
            stroke="#3E8036"
            strokeWidth={1.4}
            strokeLinejoin="round"
          />
        </G>
      );
    }

    const renderBloomHead = () => {
      switch (shape) {
        case 'sunflower':
          return (
            <G>
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, idx) => (
                <Ellipse
                  key={deg}
                  cx="100"
                  cy="31"
                  rx="7.5"
                  ry="19"
                  transform={`rotate(${deg} 100 58)`}
                  fill={idx % 2 === 0 ? petal : accent}
                  stroke="#B8801C"
                  strokeWidth={1.1}
                />
              ))}
              <Circle cx="100" cy="58" r="16" fill={center} stroke="#4A2E16" strokeWidth={1.5} />
              <Circle cx="95" cy="53" r="3" fill="#FFFFFF" opacity={0.22} />
            </G>
          );

        case 'tulip':
          return (
            <G>
              <Path
                d="M78 58 C78 34 88 26 100 40 C112 26 122 34 122 58 C122 74 112 80 100 80 C88 80 78 74 78 58 Z"
                fill={petal}
                stroke="#4A4A3A"
                strokeWidth={1.5}
                strokeLinejoin="round"
              />
              <Path
                d="M88 54 C88 32 100 24 100 24 C100 24 112 32 112 54 C112 72 106 79 100 79 C94 79 88 72 88 54 Z"
                fill={accent}
                stroke="#4A4A3A"
                strokeWidth={1.3}
              />
            </G>
          );

        case 'lotus':
          return (
            <G>
              <Ellipse cx="78" cy="60" rx="11" ry="20" transform="rotate(-40 78 60)" fill={accent} stroke="#6E5560" strokeWidth={1.3} />
              <Ellipse cx="122" cy="60" rx="11" ry="20" transform="rotate(40 122 60)" fill={accent} stroke="#6E5560" strokeWidth={1.3} />
              <Ellipse cx="88" cy="55" rx="10.5" ry="22" transform="rotate(-18 88 55)" fill={petal} stroke="#6E5560" strokeWidth={1.3} />
              <Ellipse cx="112" cy="55" rx="10.5" ry="22" transform="rotate(18 112 55)" fill={petal} stroke="#6E5560" strokeWidth={1.3} />
              <Ellipse cx="100" cy="52" rx="11" ry="24" fill={petal} stroke="#6E5560" strokeWidth={1.4} />
              <Circle cx="100" cy="64" r="7" fill={center} stroke="#9E7C22" strokeWidth={1.2} />
            </G>
          );

        case 'lavender':
          return (
            <G>
              {[26, 36, 46, 56, 66].map((y, idx) => (
                <G key={y}>
                  <Ellipse cx="91" cy={y} rx="7.5" ry="5.2" transform={`rotate(-26 91 ${y})`} fill={idx % 2 ? petal : accent} stroke="#5B468A" strokeWidth={1.2} />
                  <Ellipse cx="109" cy={y} rx="7.5" ry="5.2" transform={`rotate(26 109 ${y})`} fill={idx % 2 ? accent : petal} stroke="#5B468A" strokeWidth={1.2} />
                </G>
              ))}
              <Ellipse cx="100" cy="18" rx="6.5" ry="8.5" fill={petal} stroke="#5B468A" strokeWidth={1.2} />
            </G>
          );

        case 'hydrangea':
          return (
            <G>
              {[
                [80, 56],
                [120, 56],
                [85, 42],
                [115, 42],
                [100, 35],
                [88, 68],
                [112, 68],
                [100, 54],
              ].map(([cx, cy], idx) => (
                <G key={`${cx}-${cy}`}>
                  <Circle cx={cx} cy={cy} r="12" fill={idx % 2 ? petal : accent} stroke="#4D779B" strokeWidth={1.3} />
                  <Circle cx={cx} cy={cy} r="3" fill={center} />
                </G>
              ))}
            </G>
          );

        case 'rose':
          return (
            <G>
              <Circle cx="100" cy="56" r="24" fill={accent} stroke="#4C3B40" strokeWidth={1.5} />
              <Circle cx="100" cy="54" r="17.5" fill={petal} stroke="#4C3B40" strokeWidth={1.3} />
              <Path
                d="M90 52 C90 43 100 41 106 47 C111 52 108 62 99 62 C92 62 92 54 99 52 C103 51 104 55 100 56"
                fill="none"
                stroke="#4C3B40"
                strokeWidth={2}
                strokeLinecap="round"
              />
              <Circle cx="100" cy="54" r="3.2" fill={center} />
            </G>
          );

        case 'orchid':
          return (
            <G>
              <Ellipse cx="82" cy="52" rx="18" ry="12" transform="rotate(-18 82 52)" fill={petal} stroke="#5E3A7A" strokeWidth={1.4} />
              <Ellipse cx="118" cy="52" rx="18" ry="12" transform="rotate(18 118 52)" fill={petal} stroke="#5E3A7A" strokeWidth={1.4} />
              <Ellipse cx="100" cy="40" rx="12" ry="17" fill={accent} stroke="#5E3A7A" strokeWidth={1.4} />
              <Ellipse cx="86" cy="69" rx="11" ry="15" transform="rotate(26 86 69)" fill={accent} stroke="#5E3A7A" strokeWidth={1.3} />
              <Ellipse cx="114" cy="69" rx="11" ry="15" transform="rotate(-26 114 69)" fill={accent} stroke="#5E3A7A" strokeWidth={1.3} />
              <Ellipse cx="100" cy="61" rx="9" ry="11" fill={center} stroke="#8B6318" strokeWidth={1.3} />
            </G>
          );

        case 'daisy':
        default:
          return (
            <G>
              {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((deg) => (
                <Ellipse
                  key={`b-${deg}`}
                  cx="100"
                  cy="34"
                  rx="10"
                  ry="19"
                  transform={`rotate(${deg} 100 58)`}
                  fill={accent}
                  stroke="#D8CFC0"
                  strokeWidth={1.2}
                />
              ))}
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <Ellipse
                  key={`f-${deg}`}
                  cx="100"
                  cy="35"
                  rx="10.5"
                  ry="20"
                  transform={`rotate(${deg} 100 58)`}
                  fill={petal}
                  stroke="#E0D8CA"
                  strokeWidth={1.2}
                />
              ))}
              <Circle cx="100" cy="58" r="14.5" fill={center} stroke="#C99422" strokeWidth={1.4} />
              <Circle cx="95" cy="53" r="3.5" fill="#FFFFFF" opacity={0.45} />
            </G>
          );
      }
    };

    // Stage 4: Exact bloom matching the planted seed!
    return (
      <G>
        <Path
          d="M96.5 162 Q91 118 100 72 Q105 118 103.5 162 Z"
          fill="#56A048"
          stroke="#3E8036"
          strokeWidth={1.2}
        />
        <BotanicalLeaf x={96} y={138} side="left" size={1.2} angle={-6} tone="deep" />
        <BotanicalLeaf x={102} y={126} side="right" size={1.2} angle={8} tone="mid" />
        <BotanicalLeaf x={96} y={108} side="left" size={1.0} angle={-16} tone="mid" />
        <BotanicalLeaf x={102} y={98} side="right" size={0.98} angle={16} tone="light" />
        {renderBloomHead()}
      </G>
    );
  };

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          transform: [{ scale }, { scaleX: bounceX }, { scaleY: bounceY }],
        },
      ]}
    >
      {/* Subtle sparkles on care / pet */}
      {showSparkles && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.sparkleRow,
            {
              opacity: sparkleOpacity,
              transform: [{ translateY: sparkleY }],
            },
          ]}
        >
          <Text style={styles.sparkleSmall}>✦</Text>
          <Text style={styles.sparkleBig}>✦</Text>
          <Text style={styles.sparkleSmall}>✧</Text>
        </Animated.View>
      )}

      {/* Static Soil Mound (never sways with wind!) */}
      <View style={styles.svgBox} pointerEvents="none">
        <Svg width="100%" height="100%" viewBox="0 0 200 220">
          <Ellipse cx="100" cy="162" rx="31" ry="10" fill="#7D5C43" />
          <Ellipse cx="96" cy="160" rx="22" ry="6" fill="#916E52" />
          <Circle cx="82" cy="161" r="2" fill="#634733" />
          <Circle cx="116" cy="162" r="2.2" fill="#634733" />
        </Svg>
      </View>

      {/* Swaying foliage around pot soil pivot */}
      <Animated.View
        style={[
          styles.svgBox,
          stage > 0 && {
            transform: [{ translateY: 50 }, { rotate }, { translateY: -50 }],
          },
        ]}
      >
        <Svg width="100%" height="100%" viewBox="0 0 200 220">
          {renderPlantFoliage()}
        </Svg>
      </Animated.View>

      {/* Pot with selectable finish (terracotta / jade / ceramic white) */}
      <View style={styles.svgBox} pointerEvents="none">
        <Svg width="100%" height="100%" viewBox="0 0 200 220">
          <Defs>
            <LinearGradient id="potBodyGrad" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={potTheme.bodyLight} />
              <Stop offset="0.7" stopColor={potTheme.bodyMid} />
              <Stop offset="1" stopColor={potTheme.bodyDark} />
            </LinearGradient>
            <LinearGradient id="potRimGrad" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={potTheme.rimLight} />
              <Stop offset="0.75" stopColor={potTheme.bodyMid} />
              <Stop offset="1" stopColor={potTheme.rimDark} />
            </LinearGradient>
          </Defs>

          <Path
            d="M62 172 h76 l-8 36 q-2 8 -10 8 h-40 q-8 0 -10 -8z"
            fill="url(#potBodyGrad)"
            stroke={potTheme.stroke}
            strokeWidth={1.4}
          />
          <Rect
            x="54"
            y="160"
            width="92"
            height="15"
            rx="7.5"
            fill="url(#potRimGrad)"
            stroke={potTheme.stroke}
            strokeWidth={1.4}
          />
          {/* Subtle rim highlight */}
          <Rect x="64" y="163" width="28" height="3" rx="1.5" fill="#FFFFFF" opacity={0.3} />
          {/* Soft warm cheeks */}
          <Ellipse cx="73" cy="199" rx="6" ry="4" fill="#E88B7D" opacity={0.5} />
          <Ellipse cx="127" cy="199" rx="6" ry="4" fill="#E88B7D" opacity={0.5} />

          {happy ? (
            <>
              <Path
                d="M79 192 q4.5 -5 9 0 M112 192 q4.5 -5 9 0"
                stroke="#3B2D26"
                strokeWidth={2.8}
                fill="none"
                strokeLinecap="round"
              />
              <Path d="M93 197 q7 8 14 0z" fill="#3B2D26" />
            </>
          ) : blinking ? (
            <>
              <Path
                d="M80 192 h8 M112 192 h8"
                stroke="#3B2D26"
                strokeWidth={2.6}
                strokeLinecap="round"
              />
              <Path
                d="M94 199 q6 4 12 0"
                stroke="#3B2D26"
                strokeWidth={2.6}
                fill="none"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <Circle cx="84" cy="192" r="3.8" fill="#3B2D26" />
              <Circle cx="116" cy="192" r="3.8" fill="#3B2D26" />
              <Circle cx="82.8" cy="190.6" r="1.2" fill="#FFFFFF" />
              <Circle cx="114.8" cy="190.6" r="1.2" fill="#FFFFFF" />
              <Path
                d="M94 199 q6 4 12 0"
                stroke="#3B2D26"
                strokeWidth={2.6}
                fill="none"
                strokeLinecap="round"
              />
            </>
          )}
        </Svg>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: 192,
    height: 212,
    position: 'relative',
  },
  svgBox: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  sparkleRow: {
    position: 'absolute',
    top: 52,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    zIndex: 6,
  },
  sparkleBig: {
    fontSize: 18,
    color: '#52A972',
  },
  sparkleSmall: {
    fontSize: 13,
    color: '#F2C14E',
  },
});
