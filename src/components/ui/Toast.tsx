import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { radii, useTheme } from '../../theme/tokens';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  const { colors } = useTheme();

  if (!message) return null;

  return (
    <View pointerEvents="none" style={styles.wrapper}>
      <View style={[styles.pill, { backgroundColor: colors.ink }]}>
        <Text style={[styles.text, { color: colors.bg }]}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    top: 68,
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 20,
  },
  pill: {
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: radii.pill,
  },
  text: {
    fontSize: 14,
    fontWeight: '700',
  },
});
