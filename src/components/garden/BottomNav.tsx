import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NavTab } from '../../hooks/useGameStore';
import { radii, useTheme } from '../../theme/tokens';
import { AppIcon, AppIconName } from '../ui/AppIcon';

interface BottomNavProps {
  activeTab: NavTab;
  hasUnreadGifts: boolean;
  hasJournalAlert?: boolean;
  isAdmin?: boolean;
  onSelect: (tab: NavTab) => void;
}

const BASE_NAV_ITEMS: { key: NavTab; label: string; icon: AppIconName }[] = [
  { key: 'garden', label: 'Vườn', icon: 'garden' },
  { key: 'journal', label: 'Nhật ký', icon: 'journal' },
  { key: 'collection', label: 'Sưu tầm', icon: 'collection' },
  { key: 'gifts', label: 'Trao đổi', icon: 'exchange' },
];

export function BottomNav({
  activeTab,
  hasUnreadGifts,
  hasJournalAlert = false,
  isAdmin = false,
  onSelect,
}: BottomNavProps) {
  const { colors } = useTheme();
  const items = isAdmin
    ? [...BASE_NAV_ITEMS, { key: 'admin' as NavTab, label: 'Quản trị', icon: 'admin' as AppIconName }]
    : BASE_NAV_ITEMS;

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      {items.map((item) => {
        const isActive = activeTab === item.key;
        const showGiftDot = item.key === 'gifts' && hasUnreadGifts;
        const showJournalDot = item.key === 'journal' && hasJournalAlert;
        const showDot = showGiftDot || showJournalDot;

        return (
          <Pressable
            key={item.key}
            onPress={() => onSelect(item.key)}
            style={[
              styles.tabBtn,
              isActive && { backgroundColor: colors.rose },
            ]}
          >
            <View style={styles.iconWrap}>
              <AppIcon name={item.icon} size={26} />
            </View>
            <Text
              style={[
                styles.label,
                { color: isActive ? colors.buttonInk : colors.muted },
              ]}
            >
              {item.label}
            </Text>
            {showDot && (
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor: showJournalDot
                      ? '#E5534B'
                      : colors.roseStrong,
                  },
                ]}
              />
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 14,
    flexDirection: 'row',
    borderRadius: 30,
    padding: 6,
    shadowColor: '#285A3C',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 6,
  },
  tabBtn: {
    flex: 1,
    minHeight: 52,
    borderRadius: radii.xl,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  iconWrap: {
    marginBottom: 2,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
  },
  dot: {
    position: 'absolute',
    top: 7,
    right: 20,
    width: 9,
    height: 9,
    borderRadius: 5,
  },
});
