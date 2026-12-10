import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  DECOR_ITEMS,
  DecorItemCode,
  POT_STYLES,
  PotStyle,
} from '../../constants/game';
import { radii, useTheme } from '../../theme/tokens';
import { Button } from '../ui/Button';
import { ModalSheet } from '../ui/ModalSheet';

interface DecorModalProps {
  visible: boolean;
  streakDays: number;
  potStyle: PotStyle;
  equippedDecor: {
    left: DecorItemCode | null;
    right: DecorItemCode | null;
    top: DecorItemCode | null;
  };
  onSelectPot: (pot: PotStyle) => void;
  onToggleDecor: (code: DecorItemCode) => void;
  onClose: () => void;
}

const DECOR_EMOJI: Record<DecorItemCode, string> = {
  tea_cup: '🍵',
  mini_lamp: '🛋️',
  sleeping_cat: '🐱',
  wind_chime: '🎐',
  photo_frame: '🖼️',
  snow_globe: '🔮',
};

const SLOT_LABEL: Record<'left' | 'right' | 'top', string> = {
  left: 'Bệ trái',
  right: 'Bệ phải',
  top: 'Treo trên',
};

export function DecorModal({
  visible,
  streakDays,
  potStyle,
  equippedDecor,
  onSelectPot,
  onToggleDecor,
  onClose,
}: DecorModalProps) {
  const { colors } = useTheme();

  return (
    <ModalSheet visible={visible} onRequestClose={onClose}>
      <Text style={[styles.title, { color: colors.ink }]}>
        Kệ trang trí bệ cửa sổ
      </Text>
      <Text style={[styles.subTitle, { color: colors.muted }]}>
        Đổi kiểu chậu và đặt đồ nhỏ cạnh chậu cây · Chuỗi hiện tại: {streakDays} ngày
      </Text>

      {/* Section 1: 3 Free Pot Styles */}
      <Text style={[styles.sectionLabel, { color: colors.ink }]}>
        Kiểu chậu cây (Miễn phí)
      </Text>
      <View style={styles.potRow}>
        {POT_STYLES.map((pot) => {
          const active = potStyle === pot.key;
          return (
            <Pressable
              key={pot.key}
              onPress={() => onSelectPot(pot.key)}
              style={[
                styles.potCard,
                {
                  backgroundColor: active ? colors.rose : colors.surface,
                  borderColor: active ? colors.roseStrong : colors.line,
                },
              ]}
            >
              <View
                style={[
                  styles.potSwatch,
                  {
                    backgroundColor: pot.bodyMid,
                    borderColor: pot.stroke,
                  },
                ]}
              />
              <Text style={[styles.potName, { color: colors.ink }]}>
                {pot.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Section 2: 6 Sill Decor Items (3 Free + 3 Streak Milestones) */}
      <Text style={[styles.sectionLabel, { color: colors.ink }]}>
        Đồ trang trí trên bệ cửa
      </Text>
      <View style={styles.decorGrid}>
        {DECOR_ITEMS.map((item) => {
          const unlocked = streakDays >= item.unlockStreakDays;
          const isEquipped = equippedDecor[item.slot] === item.code;
          const pct =
            item.unlockStreakDays > 0
              ? Math.min(100, Math.round((streakDays / item.unlockStreakDays) * 100))
              : 100;

          return (
            <Pressable
              key={item.code}
              onPress={() => onToggleDecor(item.code)}
              style={[
                styles.decorCard,
                {
                  backgroundColor: isEquipped
                    ? colors.rose
                    : unlocked
                    ? colors.surface
                    : '#F7F8F7',
                  borderColor: isEquipped
                    ? colors.roseStrong
                    : colors.line,
                  opacity: unlocked ? 1 : 0.7,
                },
              ]}
            >
              <Text style={styles.decorEmoji}>{DECOR_EMOJI[item.code]}</Text>
              <Text style={[styles.decorName, { color: colors.ink }]}>
                {item.name}
              </Text>
              <Text
                style={[
                  styles.decorMeta,
                  {
                    color: isEquipped
                      ? colors.sageStrong
                      : unlocked
                      ? colors.muted
                      : colors.muted,
                  },
                ]}
              >
                {!unlocked
                  ? `Mốc ${item.unlockStreakDays} ngày (${pct}%)`
                  : isEquipped
                  ? `Đang đặt · ${SLOT_LABEL[item.slot]}`
                  : SLOT_LABEL[item.slot]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Button label="Xong" onPress={onClose} textStyle={{ color: '#FFFFFF' }} />
    </ModalSheet>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  subTitle: {
    fontSize: 12.5,
    fontWeight: '600',
    marginBottom: 14,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  potRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  potCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingVertical: 11,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 6,
  },
  potSwatch: {
    width: 30,
    height: 22,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    borderWidth: 1.6,
  },
  potName: {
    fontSize: 11.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  decorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  decorCard: {
    width: '48.5%',
    borderRadius: radii.md,
    borderWidth: 1.4,
    paddingVertical: 11,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 3,
  },
  decorEmoji: {
    fontSize: 26,
  },
  decorName: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  decorMeta: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
});
