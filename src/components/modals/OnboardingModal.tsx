import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/tokens';
import { PlantStage } from '../../types/game';
import { PlantIllustration } from '../garden/PlantIllustration';
import { Button } from '../ui/Button';
import { ModalSheet } from '../ui/ModalSheet';

interface OnboardingModalProps {
  step: number;
  onNext: () => void;
}

const SLIDES: { title: string; body: string; stage: PlantStage }[] = [
  {
    title: 'Mỗi ngày 3 cữ chăm',
    body: 'Chăm cây theo 3 cữ Trưa · Chiều · Tối. Chạm Tưới nước hoặc Bón phân để cây lớn lên mỗi ngày.',
    stage: 1,
  },
  {
    title: 'Mỗi ngày nở 1 loài hoa',
    body: 'Đủ 3 cữ cây sẽ nở hoa ngay trong ngày. Cách bạn tưới nước hay bón phân cũng ảnh hưởng loài hoa nở ra.',
    stage: 3,
  },
  {
    title: 'Thu hoạch nhận hạt mới',
    body: 'Hoa nở sẽ mở khóa ngay trong Bộ sưu tập. Bấm Thu hoạch để nhận 1 hạt giống ngẫu nhiên và gieo trồng tiếp!',
    stage: 4,
  },
];

export function OnboardingModal({ step, onNext }: OnboardingModalProps) {
  const { colors } = useTheme();
  const visible = step < SLIDES.length;
  const current = SLIDES[Math.min(step, SLIDES.length - 1)];

  return (
    <ModalSheet visible={visible}>
      <View style={styles.container}>
        <PlantIllustration stage={current.stage} happy={step === 1} scale={0.95} />
        <Text style={[styles.title, { color: colors.ink }]}>{current.title}</Text>
        <Text style={[styles.body, { color: colors.muted }]}>{current.body}</Text>

        <View style={styles.dots}>
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor: i === step ? colors.roseStrong : colors.line,
                  width: i === step ? 24 : 9,
                },
              ]}
            />
          ))}
        </View>

        <Button
          label={step < 2 ? 'Tiếp' : 'Bắt đầu trồng'}
          onPress={onNext}
        />
      </View>
    </ModalSheet>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 8,
    marginBottom: 6,
    textAlign: 'center',
  },
  body: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 8,
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
    marginVertical: 14,
  },
  dot: {
    height: 9,
    borderRadius: 5,
  },
});
