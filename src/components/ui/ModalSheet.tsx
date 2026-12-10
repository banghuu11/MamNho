import React, { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/tokens';

interface ModalSheetProps {
  visible: boolean;
  centered?: boolean;
  onRequestClose?: () => void;
  children: ReactNode;
}

export function ModalSheet({
  visible,
  centered = false,
  onRequestClose,
  children,
}: ModalSheetProps) {
  const { colors } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onRequestClose}
    >
      <Pressable
        style={[styles.overlay, centered && styles.centered]}
        onPress={onRequestClose}
      >
        <Pressable
          style={[
            styles.sheet,
            centered && styles.sheetCentered,
            { backgroundColor: colors.bg },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            {children}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(20, 40, 28, 0.5)',
    justifyContent: 'flex-end',
  },
  centered: {
    justifyContent: 'center',
    padding: 20,
  },
  sheet: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 28,
    maxHeight: '88%',
  },
  sheetCentered: {
    borderRadius: 30,
  },
});
