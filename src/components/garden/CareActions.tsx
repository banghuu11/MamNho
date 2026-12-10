import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import {
  CARE_SLOTS,
  CareSlot,
  DecorItemCode,
  DigitalGiftItem,
  POT_STYLES,
  PotStyle,
  WALL_COLORS,
  WALL_PATTERNS,
  WallColor,
  WallPattern,
  WindowFrameStyle,
  getNextDecorProgress,
  getNextSlotCountdown,
} from '../../constants/game';
import { radii, useTheme } from '../../theme/tokens';
import { CareType } from '../../types/game';
import { AppIcon } from '../ui/AppIcon';
import { ProgressBar } from '../ui/ProgressBar';

function CareLeafIcon({ active, color }: { active: boolean; color: string }) {
  return (
    <Svg width={19} height={19} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 19C5 11.2 10.2 6 19 5C18.5 13.8 13.5 19 5 19Z"
        fill={active ? color : 'none'}
        stroke={active ? '#2C3E35' : color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={active ? 1 : 0.4}
      />
      <Path
        d="M5 19L12.5 11.5"
        stroke={active ? '#2C3E35' : color}
        strokeWidth={1.6}
        strokeLinecap="round"
        opacity={active ? 1 : 0.4}
      />
    </Svg>
  );
}

const ROOM_PRESETS: {
  key: string;
  label: string;
  swatch: string;
  wallPattern: WallPattern;
  wallColor: WallColor;
  frameStyle: WindowFrameStyle;
  potStyle: PotStyle;
}[] = [
  {
    key: 'cozy',
    label: 'Ấm áp',
    swatch: '#C8856A',
    wallPattern: 'brick',
    wallColor: 'terracotta',
    frameStyle: 'cream',
    potStyle: 'terracotta',
  },
  {
    key: 'minimal',
    label: 'Tối giản',
    swatch: '#EFE7D8',
    wallPattern: 'plaster',
    wallColor: 'cream',
    frameStyle: 'walnut',
    potStyle: 'ceramic_white',
  },
  {
    key: 'botanical',
    label: 'Vườn xanh',
    swatch: '#B5CEBD',
    wallPattern: 'tile',
    wallColor: 'sage',
    frameStyle: 'forest',
    potStyle: 'jade',
  },
  {
    key: 'coastal',
    label: 'Biển chiều',
    swatch: '#A9BCCC',
    wallPattern: 'wood',
    wallColor: 'slate_blue',
    frameStyle: 'sky',
    potStyle: 'cobalt',
  },
];

interface CareActionsProps {
  ready: boolean;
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
  totalSeedsInBag: number;
  onCare: (type: CareType) => void;
  onHarvest: () => void;
  onOpenSeedBag: () => void;
  onOpenJournal: () => void;
  onOpenDecor: () => void;
  onApplyRoomPreset: (preset: {
    wallPattern: WallPattern;
    wallColor: WallColor;
    frameStyle: WindowFrameStyle;
    potStyle: PotStyle;
  }) => void;
}

const SlotCountdown = React.memo(function SlotCountdown({
  color,
}: {
  color: string;
}) {
  const [countdown, setCountdown] = useState(() => getNextSlotCountdown());

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getNextSlotCountdown());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <Text style={[styles.countdownText, { color }]}>
      Còn {countdown.formatted} tới cữ {countdown.nextLabel}
    </Text>
  );
});

export const CareActions = React.memo(function CareActions({
  ready,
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
  totalSeedsInBag,
  onCare,
  onHarvest,
  onOpenSeedBag,
  onOpenJournal,
  onOpenDecor,
  onApplyRoomPreset,
}: CareActionsProps) {
  const { colors } = useTheme();

  const currentSlotInfo =
    CARE_SLOTS.find((s) => s.key === currentSlot) ?? CARE_SLOTS[0];
  const remainingInSlot = (waterDone ? 0 : 1) + (fertilizerDone ? 0 : 1);
  const decorProgress = getNextDecorProgress(streakDays);
  const activeWallColorInfo =
    WALL_COLORS.find((w) => w.key === wallColor) ?? WALL_COLORS[0];
  const activeWallPatternLabel =
    WALL_PATTERNS.find((w) => w.key === wallPattern)?.label ?? 'Gạch cổ điển';
  const activePotLabel =
    POT_STYLES.find((p) => p.key === potStyle)?.label ?? 'Đất nung';
  const equippedCount =
    (equippedDecor.left ? 1 : 0) +
    (equippedDecor.right ? 1 : 0) +
    (equippedDecor.top ? 1 : 0);

  const renderProgressAndDecorCard = () => (
    <View
      style={[
        styles.hubCard,
        { backgroundColor: colors.surface, borderColor: colors.line },
      ]}
    >
      {/* Top row: Streak & Real-time Countdown */}
      <View style={styles.hubTopRow}>
        <View style={[styles.streakPill, { backgroundColor: colors.rose }]}>
          <Text style={[styles.streakText, { color: colors.sageStrong }]}>
            Chuỗi {streakDays} ngày
          </Text>
        </View>
        <SlotCountdown color={colors.muted} />
      </View>

      {/* % Progress Bar toward next Sill Decor */}
      <View style={styles.milestoneRow}>
        <Text style={[styles.milestoneLabel, { color: colors.ink }]}>
          {decorProgress.nextItem
            ? `Mở ${decorProgress.nextItem.name} (${decorProgress.nextItem.unlockStreakDays} ngày)`
            : 'Đã mở khóa toàn bộ kệ trang trí'}
        </Text>
        <Text style={[styles.milestonePct, { color: colors.sageStrong }]}>
          {decorProgress.percent}%
        </Text>
      </View>
      <View style={styles.barWrap}>
        <ProgressBar
          progress={decorProgress.percent / 100}
          height={8}
          fillColor={colors.roseStrong}
        />
      </View>

      {/* Bottom Action Row: Kệ trang trí & Gieo hạt */}
      <View style={styles.hubBtnRow}>
        <Pressable
          onPress={onOpenDecor}
          style={({ pressed }) => [
            styles.hubActionBtn,
            {
              backgroundColor: '#FFFFFF',
              borderColor: colors.line,
              opacity: pressed ? 0.86 : 1,
            },
          ]}
        >
          <AppIcon name="garden" size={20} />
          <Text style={[styles.hubActionText, { color: colors.ink }]}>
            Trang trí góc cửa sổ
          </Text>
        </Pressable>

        {totalSeedsInBag > 0 && (
          <Pressable
            onPress={onOpenSeedBag}
            style={({ pressed }) => [
              styles.seedChipBtn,
              {
                backgroundColor: colors.peach,
                opacity: pressed ? 0.86 : 1,
              },
            ]}
          >
            <Text style={[styles.seedChipText, { color: colors.buttonInk }]}>
              Gieo hạt ({totalSeedsInBag})
            </Text>
          </Pressable>
        )}
      </View>

      {/* Quick Room Style Presets + Active Summary */}
      <View style={[styles.roomDivider, { backgroundColor: colors.line }]} />
      <View style={styles.roomHeaderRow}>
        <Text style={[styles.roomTitle, { color: colors.ink }]}>
          Phong cách nhanh
        </Text>
        <Text style={[styles.roomMeta, { color: colors.muted }]}>
          {activeWallPatternLabel} · {activePotLabel} · {equippedCount}/3 món
        </Text>
      </View>
      <View style={styles.presetRow}>
        {ROOM_PRESETS.map((preset) => {
          const isActive =
            wallPattern === preset.wallPattern &&
            wallColor === preset.wallColor &&
            frameStyle === preset.frameStyle &&
            potStyle === preset.potStyle;
          return (
            <Pressable
              key={preset.key}
              onPress={() => onApplyRoomPreset(preset)}
              style={({ pressed }) => [
                styles.presetChip,
                {
                  backgroundColor: isActive ? colors.rose : '#FFFFFF',
                  borderColor: isActive ? colors.roseStrong : colors.line,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.presetDot,
                  {
                    backgroundColor: preset.swatch,
                    borderColor: isActive ? colors.roseStrong : 'rgba(0,0,0,0.14)',
                  },
                ]}
              />
              <Text
                style={[
                  styles.presetLabel,
                  { color: isActive ? colors.sageStrong : colors.ink },
                ]}
                numberOfLines={1}
              >
                {preset.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  if (ready) {
    return (
      <View style={styles.section}>
        <Pressable
          onPress={onHarvest}
          style={({ pressed }) => [
            styles.harvestBtn,
            {
              backgroundColor: colors.roseStrong,
              opacity: pressed ? 0.9 : 1,
            },
          ]}
        >
          <Text style={[styles.harvestText, { color: '#FFFFFF' }]}>
            Thu hoạch hoa hôm nay
          </Text>
        </Pressable>
        <Text style={[styles.hint, { color: colors.muted }]}>
          Cây đã nở hoa và mở khóa trong Bộ sưu tập! Bấm để thu hoạch nhận 1 hạt giống mới.
        </Text>
        {renderProgressAndDecorCard()}
      </View>
    );
  }

  return (
    <View style={styles.section}>
      {/* Current time-slot remaining indicator */}
      <View style={styles.petalsRow}>
        <Text style={[styles.petalsLabel, { color: colors.ink }]}>
          {!slotClaimed
            ? `Chưa nhận lượt cữ ${currentSlotInfo.label}`
            : remainingInSlot === 0
            ? `Đã chăm đủ cữ ${currentSlotInfo.label}`
            : `Cữ ${currentSlotInfo.label} còn ${remainingInSlot} lượt chăm`}
        </Text>
        <View style={styles.petalsGroup}>
          <CareLeafIcon active={slotClaimed && !waterDone} color={colors.roseStrong} />
          <CareLeafIcon active={slotClaimed && !fertilizerDone} color={colors.roseStrong} />
        </View>
      </View>

      {/* 2-Column Horizontal Care Buttons */}
      <View style={styles.twoColRow}>
        <Pressable
          disabled={slotClaimed && waterDone}
          onPress={() => (slotClaimed ? onCare('water') : onOpenJournal())}
          style={({ pressed }) => [
            styles.colBtn,
            {
              backgroundColor: colors.lilac,
              opacity: slotClaimed && waterDone ? 0.48 : pressed ? 0.9 : 1,
            },
          ]}
        >
          <AppIcon name="water" size={32} />
          <Text style={[styles.colTitle, { color: colors.buttonInk }]}>
            Tưới nước
          </Text>
          <Text style={[styles.colSub, { color: colors.buttonInk }]}>
            {!slotClaimed
              ? 'Nhận ở Nhật ký'
              : waterDone
              ? 'Đã tưới ✓'
              : 'Chạm để tưới'}
          </Text>
        </Pressable>

        <Pressable
          disabled={slotClaimed && fertilizerDone}
          onPress={() => (slotClaimed ? onCare('fertilizer') : onOpenJournal())}
          style={({ pressed }) => [
            styles.colBtn,
            {
              backgroundColor: colors.peach,
              opacity: slotClaimed && fertilizerDone ? 0.48 : pressed ? 0.9 : 1,
            },
          ]}
        >
          <AppIcon name="fertilizer" size={32} />
          <Text style={[styles.colTitle, { color: colors.buttonInk }]}>
            Bón phân
          </Text>
          <Text style={[styles.colSub, { color: colors.buttonInk }]}>
            {!slotClaimed
              ? 'Nhận ở Nhật ký'
              : fertilizerDone
              ? 'Đã bón ✓'
              : 'Chạm để bón'}
          </Text>
        </Pressable>
      </View>

      {/* Streak + Countdown + % Progress + Decor Shelf Card */}
      {renderProgressAndDecorCard()}
    </View>
  );
});

const styles = StyleSheet.create({
  section: {
    marginTop: 8,
  },
  petalsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  petalsLabel: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  petalsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  colBtn: {
    flex: 1,
    borderRadius: 22,
    paddingVertical: 13,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(60, 47, 61, 0.12)',
  },
  colTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    marginTop: 2,
  },
  colSub: {
    fontSize: 11.5,
    fontWeight: '700',
    opacity: 0.78,
  },
  hubCard: {
    borderRadius: 22,
    borderWidth: 1.3,
    padding: 13,
  },
  hubTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 10,
  },
  streakPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  streakText: {
    fontSize: 12,
    fontWeight: '700',
  },
  countdownText: {
    fontSize: 12,
    fontWeight: '700',
  },
  milestoneRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  milestoneLabel: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  milestonePct: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  barWrap: {
    height: 8,
    marginBottom: 11,
  },
  hubBtnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  hubActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radii.md,
    borderWidth: 1.3,
  },
  hubActionText: {
    fontSize: 13,
    fontWeight: '700',
  },
  seedChipBtn: {
    paddingVertical: 10,
    paddingHorizontal: 13,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seedChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  roomDivider: {
    height: 1,
    marginVertical: 11,
    opacity: 0.7,
  },
  roomHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  roomTitle: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  roomMeta: {
    fontSize: 11,
    fontWeight: '600',
    flexShrink: 1,
    textAlign: 'right',
  },
  presetRow: {
    flexDirection: 'row',
    gap: 6,
  },
  presetChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: 6,
    borderRadius: 12,
    borderWidth: 1.2,
  },
  presetDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 1,
  },
  presetLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  harvestBtn: {
    minHeight: 58,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(24, 66, 42, 0.25)',
    marginBottom: 6,
  },
  harvestText: {
    fontSize: 18,
    fontWeight: '700',
  },
  hint: {
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 18,
    marginBottom: 10,
    paddingHorizontal: 4,
  },
});
