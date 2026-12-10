import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/tokens';

interface ProgressBarProps {
  progress: number; // 0 to 1
  height?: number;
  fillColor?: string;
  trackColor?: string;
}

export function ProgressBar({
  progress,
  height = 12,
  fillColor,
  trackColor,
}: ProgressBarProps) {
  const { colors } = useTheme();
  const clamped = Math.max(0, Math.min(1, progress));

  return (
    <View
      style={[
        styles.track,
        {
          height,
          borderRadius: height / 2,
          backgroundColor: trackColor ?? colors.line,
        },
      ]}
    >
      <View
        style={[
          styles.fill,
          {
            width: `${clamped * 100}%`,
            borderRadius: height / 2,
            backgroundColor: fillColor ?? colors.roseStrong,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flex: 1,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
