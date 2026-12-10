import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FlowerBadgeSvg } from '../components/collection/FlowerBadgeSvg';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ModalSheet } from '../components/ui/ModalSheet';
import {
  DIGITAL_COLLECTION,
  DigitalGiftItem,
  FlowerRarity,
  RARITY_LABELS,
} from '../constants/game';
import { radii, useTheme } from '../theme/tokens';

interface CollectionScreenProps {
  flowers: DigitalGiftItem[];
  unlockedNames: string[];
  seedBag: Record<string, number>;
  currentPlantCode: string;
  onPlantSeed: (code: string) => boolean;
}

type FilterKey = 'all' | FlowerRarity;

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'common', label: 'Phổ biến' },
  { key: 'rare', label: 'Hiếm' },
  { key: 'epic', label: 'Đặc biệt' },
];

const RARITY_DOT_COLOR: Record<FlowerRarity, string> = {
  common: '#52A972',
  rare: '#4B9CD3',
  epic: '#E09F3E',
};

export function CollectionScreen({
  flowers,
  unlockedNames,
  seedBag,
  currentPlantCode,
  onPlantSeed,
}: CollectionScreenProps) {
  const { colors } = useTheme();
  const [filter, setFilter] = useState<FilterKey>('all');
  const [selected, setSelected] = useState<DigitalGiftItem | null>(null);

  const filteredFlowers = useMemo(() => {
    if (filter === 'all') return flowers;
    return flowers.filter((item) => item.rarity === filter);
  }, [filter, flowers]);

  const selectedUnlocked = selected ? unlockedNames.includes(selected.name) : false;
  const selectedSeedCount = selected ? seedBag[selected.code] ?? 0 : 0;

  return (
    <View>
      <Text style={[styles.heading, { color: colors.ink }]}>
        Bộ sưu tập hoa
      </Text>

      {/* Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              style={[
                styles.filterPill,
                {
                  backgroundColor: active ? colors.rose : colors.surface,
                  borderColor: active ? colors.roseStrong : colors.line,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: active ? colors.buttonInk : colors.muted },
                ]}
              >
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* 3-Column Flower Grid */}
      <View style={styles.grid}>
        {filteredFlowers.map((item) => {
          const unlocked = unlockedNames.includes(item.name);
          const ownedSeeds = seedBag[item.code] ?? 0;

          return (
            <Pressable
              key={item.code}
              onPress={() => setSelected(item)}
              style={({ pressed }) => [
                styles.cell,
                unlocked
                  ? {
                      backgroundColor: colors.surface,
                      borderWidth: 1.5,
                      borderColor: colors.line,
                    }
                  : {
                      backgroundColor: '#FAFBF9',
                      borderWidth: 1.5,
                      borderStyle: 'dashed',
                      borderColor: ownedSeeds > 0 ? colors.roseStrong : colors.line,
                    },
                pressed && { opacity: 0.85 },
              ]}
            >
              <View
                style={[
                  styles.rarityDot,
                  {
                    backgroundColor: RARITY_DOT_COLOR[item.rarity],
                    opacity: unlocked ? 1 : 0.4,
                  },
                ]}
              />

              {ownedSeeds > 0 && (
                <View style={[styles.countPill, { backgroundColor: colors.peach }]}>
                  <Text style={[styles.countPillText, { color: colors.buttonInk }]}>
                    x{ownedSeeds}
                  </Text>
                </View>
              )}

              <FlowerBadgeSvg flower={item} unlocked={unlocked} size={50} />
              <Text
                numberOfLines={2}
                style={[
                  styles.name,
                  { color: unlocked ? colors.ink : colors.muted },
                ]}
              >
                {unlocked ? item.name : '???'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[styles.hint, { color: colors.muted }]}>
        Khi thu hoạch hoa, bạn sẽ nhận 1 hạt ngẫu nhiên. Gieo hạt và chăm nở hoa để mở khóa loài đó.
      </Text>

      {/* Flower Detail Modal */}
      <ModalSheet
        visible={Boolean(selected)}
        centered
        onRequestClose={() => setSelected(null)}
      >
        {selected && (
          <View style={styles.detailWrap}>
            <View
              style={[
                styles.detailPreview,
                { backgroundColor: colors.surface, borderColor: colors.line },
              ]}
            >
              <FlowerBadgeSvg
                flower={selected}
                unlocked={selectedUnlocked}
                size={96}
              />
            </View>

            <View style={styles.detailBadge}>
              <Badge
                label={RARITY_LABELS[selected.rarity]}
                tone={selected.rarity === 'common' ? 'sage' : 'rose'}
              />
            </View>

            <Text style={[styles.detailTitle, { color: colors.ink }]}>
              {selectedUnlocked ? selected.name : 'Loài hoa bí ẩn'}
            </Text>

            <Text style={[styles.detailDesc, { color: colors.muted }]}>
              {selectedUnlocked
                ? selected.description
                : selectedSeedCount > 0
                ? `Bạn đang có ${selectedSeedCount} hạt giống loài này. Gieo vào chậu và chăm nở hoa để mở khóa nhé!`
                : 'Thu hoạch hoa để nhận hạt giống ngẫu nhiên và khám phá loài hoa này.'}
            </Text>

            {currentPlantCode === selected.code ? (
              <View style={styles.plantingTag}>
                <Badge label="Đang trồng trong chậu" tone="sage" />
              </View>
            ) : selectedSeedCount > 0 ? (
              <Button
                label={`Gieo hạt này ngay (có ${selectedSeedCount} hạt)`}
                onPress={() => {
                  if (onPlantSeed(selected.code)) {
                    setSelected(null);
                  }
                }}
              />
            ) : null}

            <Button
              label="Đóng"
              variant="secondary"
              onPress={() => setSelected(null)}
            />
          </View>
        )}
      </ModalSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: {
    fontSize: 22,
    fontWeight: '700',
    marginTop: 6,
    marginBottom: 12,
    marginHorizontal: 2,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 12,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.pill,
    borderWidth: 1.5,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  cell: {
    width: '31%',
    minHeight: 108,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    gap: 5,
    position: 'relative',
  },
  rarityDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  countPill: {
    position: 'absolute',
    top: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 99,
  },
  countPillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  name: {
    fontSize: 11.5,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 15,
  },
  hint: {
    fontSize: 12.5,
    fontWeight: '700',
    lineHeight: 19,
    marginTop: 14,
    paddingHorizontal: 4,
  },
  detailWrap: {
    alignItems: 'center',
    width: '100%',
  },
  detailPreview: {
    width: 124,
    height: 124,
    borderRadius: 28,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  detailBadge: {
    marginBottom: 6,
  },
  detailTitle: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 6,
  },
  detailDesc: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginBottom: 12,
    paddingHorizontal: 6,
  },
  plantingTag: {
    marginBottom: 4,
  },
});
