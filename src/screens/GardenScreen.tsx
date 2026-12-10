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
  Season,
  WindStrength,
} from '../constants/game';
import { WeatherCondition } from '../hooks/useRealtimeWeather';
import { useTheme } from '../theme/tokens';
import { ActionFx, CareType, PlantStage } from '../types/game';

interface GardenScreenProps {
  completedSlotsCount: number;
  currentSlot: CareSlot;
  slotClaimed: boolean;
  waterDone: boolean;
  fertilizerDone: boolean;
  streakDays: number;
  potStyle: PotStyle;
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
  happy: boolean;
  fx: ActionFx | null;
  ready: boolean;
  totalSeedsInBag: number;
  onCare: (type: CareType) => void;
  onHarvest: () => void;
  onOpenSeedBag: () => void;
  onOpenJournal: () => void;
  onOpenDecor: () => void;
}

export function GardenScreen({
  completedSlotsCount,
  currentSlot,
  slotClaimed,
  waterDone,
  fertilizerDone,
  streakDays,
  potStyle,
  equippedDecor,
  currentPlant,
  season,
  windStrength,
  weatherCondition,
  temperature,
  weatherLabel,
  stage,
  happy,
  fx,
  ready,
  totalSeedsInBag,
  onCare,
  onHarvest,
  onOpenSeedBag,
  onOpenJournal,
  onOpenDecor,
}: GardenScreenProps) {
  const { colors } = useTheme();

  return (
    <View>
      <WindowScene
        stage={stage}
        flower={currentPlant}
        potStyle={potStyle}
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

      <View style={styles.statRow}>
        <Text style={[styles.statLabel, { color: colors.muted }]}>
          Hôm nay
        </Text>
        <ProgressBar progress={completedSlotsCount / 3} />
        <Text style={[styles.statValue, { color: colors.ink }]}>
          {completedSlotsCount}/3 cữ
        </Text>
      </View>

      <CareActions
        ready={ready}
        currentSlot={currentSlot}
        slotClaimed={slotClaimed}
        waterDone={waterDone}
        fertilizerDone={fertilizerDone}
        streakDays={streakDays}
        currentPlant={currentPlant}
        totalSeedsInBag={totalSeedsInBag}
        onCare={onCare}
        onHarvest={onHarvest}
        onOpenSeedBag={onOpenSeedBag}
        onOpenJournal={onOpenJournal}
        onOpenDecor={onOpenDecor}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 14,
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
