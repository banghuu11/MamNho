import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { radii, useTheme } from '../../theme/tokens';

interface BadgeProps {
  label: string;
  tone?: 'sage' | 'rose' | 'surface';
}

export function Badge({ label, tone = 'sage' }: BadgeProps) {
  const { colors } = useTheme();
  const backgroundColor =
    tone === 'rose' ? colors.rose : tone === 'surface' ? colors.surface : colors.sage;

  return (
    <View style={[styles.badge, { backgroundColor }]}>
      <Text style={[styles.text, { color: colors.buttonInk }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 11,
    paddingVertical: 3,
    borderRadius: radii.pill,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
  },
});
