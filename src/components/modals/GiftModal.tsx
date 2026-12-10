import React, { useEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { DIGITAL_COLLECTION, GIFT_ODDS } from '../../constants/game';
import { GiftModalState } from '../../hooks/useGameStore';
import { useTheme } from '../../theme/tokens';
import { FlowerBadgeSvg } from '../collection/FlowerBadgeSvg';
import { Badge } from '../ui/Badge';
import { AppIcon } from '../ui/AppIcon';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ModalSheet } from '../ui/ModalSheet';

interface GiftModalProps {
  gift: GiftModalState | null;
  stock: number;
  onOpenGift: () => void;
  onGoToGifts: () => void;
  onReplant: () => void;
}

const USE_NATIVE = Platform.OS !== 'web';

export function GiftModal({
  gift,
  stock,
  onOpenGift,
  onGoToGifts,
  onReplant,
}: GiftModalProps) {
  const { colors } = useTheme();
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!gift?.shaking) {
      shakeAnim.setValue(0);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 1, duration: 110, useNativeDriver: USE_NATIVE }),
        Animated.timing(shakeAnim, { toValue: -1, duration: 110, useNativeDriver: USE_NATIVE }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 110, useNativeDriver: USE_NATIVE }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [gift?.shaking, shakeAnim]);

  const rotate = shakeAnim.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-12deg', '12deg'],
  });

  const result = gift?.result;
  const mysteryFlower =
    result && !result.isReal
      ? DIGITAL_COLLECTION.find((f) => f.code === result.code) ??
        DIGITAL_COLLECTION[0]
      : null;

  return (
    <ModalSheet visible={Boolean(gift)} centered>
      {result ? (
        <View style={styles.center}>
          <Card style={[styles.giftCard, { backgroundColor: colors.rose }]}>
            {mysteryFlower ? (
              <View style={styles.mysteryPreview}>
                <FlowerBadgeSvg
                  flower={mysteryFlower}
                  unlocked={false}
                  size={84}
                />
              </View>
            ) : (
              <Text style={styles.resultEmoji}>{result.emoji}</Text>
            )}
            <View style={styles.badgeWrap}>
              <Badge
                label={result.isReal ? 'Quà thật' : 'Hạt giống mới'}
                tone="surface"
              />
            </View>
            <Text style={[styles.resultName, { color: colors.buttonInk }]}>
              {result.name}
            </Text>
          </Card>

          <Text style={[styles.note, { color: colors.muted }]}>
            {result.note ||
              (result.isReal
                ? 'Điền địa chỉ ở mục Quà để nhận.'
                : 'Đã thêm vào bộ sưu tập.')}
          </Text>

          {result.isReal && (
            <Button label="Nhận quà thật" onPress={onGoToGifts} />
          )}
          <Button
            label={result.isReal ? 'Trồng hạt mới' : 'Gieo hạt vừa nhận'}
            variant={result.isReal ? 'secondary' : 'primary'}
            onPress={onReplant}
          />
        </View>
      ) : (
        <View style={styles.center}>
          <Text style={[styles.heading, { color: colors.ink }]}>
            Hộp quà của bạn
          </Text>
          <Animated.View style={[styles.boxWrap, { transform: [{ rotate }] }]}>
            <AppIcon name="giftbox" size={78} />
          </Animated.View>

          <Card style={styles.oddsCard}>
            <Text style={[styles.oddsTitle, { color: colors.ink }]}>
              Tỷ lệ quà khi thu hoạch
            </Text>
            {GIFT_ODDS.map((item) => (
              <View key={item.label} style={styles.oddsRow}>
                <Text style={[styles.oddsLabel, { color: colors.ink }]}>
                  {item.label}
                </Text>
                <Text style={[styles.oddsRate, { color: colors.ink }]}>
                  {item.rate}
                </Text>
              </View>
            ))}
            <Text style={[styles.oddsNote, { color: colors.muted }]}>
              Quà thật cần chăm ít nhất 20/30 ngày. Kho quà thật còn {stock}.
            </Text>
          </Card>

          <Button
            label="Mở quà"
            disabled={Boolean(gift?.shaking)}
            onPress={onOpenGift}
          />
        </View>
      )}
    </ModalSheet>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
  },
  boxWrap: {
    marginVertical: 10,
  },
  giftCard: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 22,
  },
  resultEmoji: {
    fontSize: 64,
    marginBottom: 8,
  },
  mysteryPreview: {
    width: 100,
    height: 100,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  badgeWrap: {
    marginBottom: 8,
  },
  resultName: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  note: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 6,
  },
  oddsCard: {
    width: '100%',
    marginTop: 4,
  },
  oddsTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  oddsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  oddsLabel: {
    fontSize: 14,
  },
  oddsRate: {
    fontSize: 14,
    fontWeight: '700',
  },
  oddsNote: {
    fontSize: 12,
    marginTop: 6,
    lineHeight: 18,
  },
});
