import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { radii, useTheme } from '../../theme/tokens';
import { CareLog } from '../../types/game';

interface CareGarlandProps {
  day: number;
  careDays: number;
  countedToday: boolean;
  logs: CareLog[];
}

function MiniBlossom() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24">
      <Circle cx="12" cy="6.5" r="4" fill="#FF9EB8" />
      <Circle cx="17.2" cy="10.2" r="4" fill="#FFB3C8" />
      <Circle cx="15.2" cy="16.4" r="4" fill="#FF9EB8" />
      <Circle cx="8.8" cy="16.4" r="4" fill="#FFB3C8" />
      <Circle cx="6.8" cy="10.2" r="4" fill="#FF9EB8" />
      <Circle cx="12" cy="12" r="3.4" fill="#FFD15C" />
    </Svg>
  );
}

function MiniGift() {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 10h16v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V10Z"
        fill="#FFD1E0"
        stroke="#FF7EA5"
        strokeWidth={2}
      />
      <Path d="M12 10v12M4 14h16" stroke="#FF7EA5" strokeWidth={2} />
      <Path
        d="M12 10C9.5 10 8.5 6.5 10.5 6.5C12 6.5 12 10 12 10ZM12 10C14.5 10 15.5 6.5 13.5 6.5C12 6.5 12 10 12 10Z"
        fill="#FFD15C"
        stroke="#FF7EA5"
        strokeWidth={1.6}
      />
    </Svg>
  );
}

export function CareGarland({
  day,
  careDays,
  countedToday,
  logs,
}: CareGarlandProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
      {/* Cozy Header */}
      <View style={styles.headerRow}>
        <Text style={[styles.headerTitle, { color: colors.ink }]}>
          🌸 Lịch chăm 30 ngày
        </Text>
        <View style={[styles.counterPill, { backgroundColor: colors.sage }]}>
          <Text style={[styles.counterText, { color: colors.buttonInk }]}>
            {careDays}/20 ngày quà thật
          </Text>
        </View>
      </View>

      {/* 3x10 Cute Sticker Grid */}
      <View style={styles.grid}>
        {Array.from({ length: 30 }, (_, idx) => {
          const dayNum = idx + 1;
          const isPast = idx < day - 1;
          const isCurrent = idx === day - 1;
          const isCared = (isPast && Boolean(logs[idx]?.cared)) || (isCurrent && countedToday);
          const isMissed = isPast && !logs[idx]?.cared;
          const isBloomMilestone = dayNum === 21;
          const isGiftMilestone = dayNum === 30;

          return (
            <View
              key={dayNum}
              style={[
                styles.cell,
                {
                  backgroundColor: isCared
                    ? '#FFF0F5'
                    : isCurrent
                    ? '#FFFFFF'
                    : isBloomMilestone
                    ? '#EDF9F2'
                    : isGiftMilestone
                    ? '#FFF6E5'
                    : 'rgba(255, 255, 255, 0.72)',
                  borderColor: isCurrent
                    ? colors.roseStrong
                    : isCared
                    ? '#FFC2D4'
                    : isBloomMilestone
                    ? colors.sageStrong
                    : isGiftMilestone
                    ? '#F5B951'
                    : colors.line,
                  borderWidth: isCurrent ? 2.2 : 1.3,
                  opacity: isMissed ? 0.45 : 1,
                },
              ]}
            >
              {isCared ? (
                <MiniBlossom />
              ) : isGiftMilestone ? (
                <MiniGift />
              ) : isBloomMilestone ? (
                <Text style={styles.milestoneIcon}>🌷</Text>
              ) : isMissed ? (
                <Text style={[styles.missedText, { color: colors.muted }]}>–</Text>
              ) : (
                <Text
                  style={[
                    styles.dayNum,
                    {
                      color: isCurrent ? colors.roseStrong : colors.muted,
                      fontWeight: isCurrent ? '700' : '600',
                    },
                  ]}
                >
                  {dayNum}
                </Text>
              )}
            </View>
          );
        })}
      </View>

      {/* Legend */}
      <View style={styles.legendRow}>
        <Text style={[styles.legendText, { color: colors.muted }]}>
          🌷 Ngày 21: nở sớm nhất
        </Text>
        <Text style={[styles.legendText, { color: colors.muted }]}>
          🎁 Ngày 30: mở quà
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.lg,
    padding: 12,
    borderWidth: 1.5,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  counterPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  counterText: {
    fontSize: 11,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 6,
  },
  cell: {
    width: '9.1%',
    aspectRatio: 1,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNum: {
    fontSize: 10,
  },
  missedText: {
    fontSize: 11,
    fontWeight: '700',
  },
  milestoneIcon: {
    fontSize: 12,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 9,
    paddingHorizontal: 2,
  },
  legendText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
});
