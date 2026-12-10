import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CareActions } from '../components/garden/CareActions';
import { WindowScene } from '../components/garden/WindowScene';
import { ProgressBar } from '../components/ui/ProgressBar';
import {
  CareSlot,
  DecorItemCode,
  DigitalGiftItem,
  PotStyle,
  SEASONS,
  Season,
  WallColor,
  WallPattern,
  WindStrength,
  WindowFrameStyle,
} from '../constants/game';
import { WeatherCondition } from '../hooks/useRealtimeWeather';
import { useTheme } from '../theme/tokens';
import { ActionFx, CareType, PlantStage } from '../types/game';

interface GardenScreenProps {
  completedSlotsCount: number;
  growthPercent: number;
  currentSlot: CareSlot;
  slotClaimed: boolean;
  waterDone: boolean;
  fertilizerDone: boolean;
  streakDays: number;
  potStyle: PotStyle;
  wallPattern: WallPattern;
  wallColor: WallColor;
  frameStyle: WindowFrameStyle;
  equippedDecor: {
    left: DecorItemCode | null;
    right: DecorItemCode | null;
    top: DecorItemCode | null;
  };
  currentPlant: DigitalGiftItem;
  season: Season;
  windStrength: WindStrength;
  weatherCondition: WeatherCondition;
  temperature: number | null;
  weatherLabel: string;
  stage: PlantStage;
  hasPlantedSeed: boolean;
  happy: boolean;
  fx: ActionFx | null;
  ready: boolean;
  totalSeedsInBag: number;
  onCare: (type: CareType) => void;
  onPlantSeed: () => void;
  onHarvest: () => void;
  onOpenSeedBag: () => void;
  onOpenJournal: () => void;
  onOpenDecor: () => void;
}

export function GardenScreen({
  completedSlotsCount,
  growthPercent,
  currentSlot,
  slotClaimed,
  waterDone,
  fertilizerDone,
  streakDays,
  potStyle,
  wallPattern,
  wallColor,
  frameStyle,
  equippedDecor,
  currentPlant,
  season,
  windStrength,
  weatherCondition,
  temperature,
  weatherLabel,
  stage,
  hasPlantedSeed,
  happy,
  fx,
  ready,
  totalSeedsInBag,
  onCare,
  onPlantSeed,
  onHarvest,
  onOpenSeedBag,
  onOpenJournal,
  onOpenDecor,
}: GardenScreenProps) {
  const { colors } = useTheme();
  const seasonLabel = SEASONS.find((s) => s.key === season)?.label ?? 'Xuân';
  const weatherPillText =
    temperature !== null ? `${temperature}°C · ${weatherLabel}` : weatherLabel;

  return (
    <View>
      <WindowScene
        stage={stage}
        hasPlantedSeed={hasPlantedSeed}
        flower={currentPlant}
        potStyle={potStyle}
        wallPattern={wallPattern}
        wallColor={wallColor}
        frameStyle={frameStyle}
        equippedDecor={equippedDecor}
        happy={happy}
        fx={fx}
        timeSlot={currentSlot}
        season={season}
        windStrength={windStrength}
        weatherCondition={weatherCondition}
        temperature={temperature}
        weatherLabel={weatherLabel}
      />

      <View style={styles.metaPillsRow}>
        <View style={[styles.metaPill, { backgroundColor: colors.surface, borderColor: colors.line }]}>
          <Text style={[styles.metaPillText, { color: colors.ink }]}>
            Mùa {seasonLabel}
          </Text>
        </View>
        <View style={[styles.metaPill, styles.weatherPill, { backgroundColor: colors.rose, borderColor: colors.line }]}>
          <Text
            style={[styles.metaPillText, { color: colors.sageStrong }]}
            numberOfLines={1}
          >
            {weatherPillText}
          </Text>
        </View>
      </View>

      <View style={styles.statRow}>
        <Text style={[styles.statLabel, { color: colors.muted }]}>
          Tiến độ
        </Text>
        <ProgressBar progress={growthPercent / 100} />
        <Text style={[styles.statValue, { color: colors.ink }]}>
          {growthPercent}%
        </Text>
      </View>

      <CareActions
        ready={ready}
        hasPlantedSeed={hasPlantedSeed}
        currentSlot={currentSlot}
        slotClaimed={slotClaimed}
        waterDone={waterDone}
        fertilizerDone={fertilizerDone}
        streakDays={streakDays}
        currentPlant={currentPlant}
        totalSeedsInBag={totalSeedsInBag}
        onCare={onCare}
        onPlantSeed={onPlantSeed}
        onHarvest={onHarvest}
        onOpenSeedBag={onOpenSeedBag}
        onOpenJournal={onOpenJournal}
        onOpenDecor={onOpenDecor}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  metaPillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    gap: 8,
  },
  metaPill: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 99,
    borderWidth: 1,
  },
  weatherPill: {
    flexShrink: 1,
  },
  metaPillText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 10,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700',
  },
});
