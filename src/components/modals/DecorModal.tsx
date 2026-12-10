import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, Line, Path, Polygon, Rect } from 'react-native-svg';
import {
  DECOR_ITEMS,
  DecorItemCode,
  POT_STYLES,
  PotStyle,
  PotStyleInfo,
  WALL_COLORS,
  WALL_PATTERNS,
  WINDOW_FRAME_STYLES,
  WallColor,
  WallPattern,
  WindowFrameStyle,
} from '../../constants/game';
import { radii, useTheme } from '../../theme/tokens';
import { Button } from '../ui/Button';
import { ModalSheet } from '../ui/ModalSheet';

type DecorCategory = 'all' | 'wall' | 'frame' | 'pot' | 'sill';
type SillSlotFilter = 'all' | 'left' | 'right' | 'top';

interface DecorModalProps {
  visible: boolean;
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
  onSelectPot: (pot: PotStyle) => void;
  onSelectWallPattern: (pattern: WallPattern) => void;
  onSelectWallColor: (color: WallColor) => void;
  onSelectFrameStyle: (frame: WindowFrameStyle) => void;
  onToggleDecor: (code: DecorItemCode) => void;
  onClose: () => void;
}

const CATEGORIES: { key: DecorCategory; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'wall', label: 'Tường' },
  { key: 'frame', label: 'Khung & Mái' },
  { key: 'pot', label: 'Chậu cây' },
  { key: 'sill', label: 'Bệ cửa' },
];

const SILL_FILTERS: { key: SillSlotFilter; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'left', label: 'Bệ trái' },
  { key: 'right', label: 'Bệ phải' },
  { key: 'top', label: 'Treo trên' },
];

const SLOT_LABEL: Record<'left' | 'right' | 'top', string> = {
  left: 'Bệ trái',
  right: 'Bệ phải',
  top: 'Treo trên',
};

function WallPatternPreview({
  pattern,
  base,
  accent,
  mortar,
}: {
  pattern: WallPattern;
  base: string;
  accent: string;
  mortar: string;
}) {
  return (
    <Svg width={44} height={32} viewBox="0 0 44 32">
      <Rect x="1" y="1" width="42" height="30" rx="6" fill={base} stroke={accent} strokeWidth={1.2} />
      {pattern === 'brick' && (
        <>
          <Line x1="2" y1="11" x2="42" y2="11" stroke={mortar} strokeWidth={1.6} />
          <Line x1="2" y1="21" x2="42" y2="21" stroke={mortar} strokeWidth={1.6} />
          <Line x1="16" y1="2" x2="16" y2="11" stroke={mortar} strokeWidth={1.6} />
          <Line x1="32" y1="2" x2="32" y2="11" stroke={mortar} strokeWidth={1.6} />
          <Line x1="9" y1="11" x2="9" y2="21" stroke={mortar} strokeWidth={1.6} />
          <Line x1="25" y1="11" x2="25" y2="21" stroke={mortar} strokeWidth={1.6} />
          <Line x1="16" y1="21" x2="16" y2="30" stroke={mortar} strokeWidth={1.6} />
          <Line x1="32" y1="21" x2="32" y2="30" stroke={mortar} strokeWidth={1.6} />
        </>
      )}
      {pattern === 'wood' && (
        <>
          <Line x1="12" y1="2" x2="12" y2="30" stroke={accent} strokeWidth={1.4} />
          <Line x1="22" y1="2" x2="22" y2="30" stroke={accent} strokeWidth={1.4} />
          <Line x1="32" y1="2" x2="32" y2="30" stroke={accent} strokeWidth={1.4} />
        </>
      )}
      {pattern === 'tile' && (
        <>
          <Line x1="2" y1="11" x2="42" y2="11" stroke={mortar} strokeWidth={1.2} />
          <Line x1="2" y1="21" x2="42" y2="21" stroke={mortar} strokeWidth={1.2} />
          <Line x1="22" y1="2" x2="22" y2="11" stroke={mortar} strokeWidth={1.2} />
          <Line x1="12" y1="11" x2="12" y2="21" stroke={mortar} strokeWidth={1.2} />
          <Line x1="32" y1="11" x2="32" y2="21" stroke={mortar} strokeWidth={1.2} />
          <Line x1="22" y1="21" x2="22" y2="30" stroke={mortar} strokeWidth={1.2} />
        </>
      )}
      {pattern === 'plaster' && (
        <>
          <Circle cx="12" cy="10" r="1.1" fill="#FFFFFF" opacity={0.4} />
          <Circle cx="30" cy="18" r="1.4" fill="#FFFFFF" opacity={0.35} />
          <Circle cx="20" cy="24" r="1" fill={accent} opacity={0.45} />
        </>
      )}
    </Svg>
  );
}

function PotPreview({ pot }: { pot: PotStyleInfo }) {
  return (
    <Svg width={36} height={30} viewBox="0 0 36 30">
      <Path
        d="M7 10 H29 L26 26 C25.6 27.6 24.4 28.5 22.8 28.5 H13.2 C11.6 28.5 10.4 27.6 10 26 Z"
        fill={pot.bodyMid}
        stroke={pot.stroke}
        strokeWidth={1.5}
      />
      <Rect
        x="4.5"
        y="5"
        width="27"
        height="6"
        rx="3"
        fill={pot.rimLight}
        stroke={pot.stroke}
        strokeWidth={1.5}
      />
      <Circle cx="14.5" cy="18.5" r="1.4" fill="#3B2B22" />
      <Circle cx="21.5" cy="18.5" r="1.4" fill="#3B2B22" />
      <Path d="M16.5 21 Q18 22.6 19.5 21" stroke="#3B2B22" strokeWidth={1.3} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

function DecorItemIcon({ code }: { code: DecorItemCode }) {
  switch (code) {
    case 'tea_cup':
      return (
        <Svg width={34} height={34} viewBox="0 0 36 36">
          <Path d="M14 9 Q12 6 15 4 M20 9 Q22 6 19 4" stroke="#8FB0A1" strokeWidth={1.6} fill="none" strokeLinecap="round" />
          <Path d="M25 16 C30 16 30 24 25 24" stroke="#5A7E6E" strokeWidth={2.4} fill="none" strokeLinecap="round" />
          <Rect x="9" y="13" width="17" height="16" rx="5" fill="#E8F4EE" stroke="#5A7E6E" strokeWidth={1.6} />
          <Ellipse cx="17.5" cy="14" rx="7.5" ry="2" fill="#C49A6C" />
        </Svg>
      );
    case 'sleeping_cat':
      return (
        <Svg width={34} height={34} viewBox="0 0 36 36">
          <Ellipse cx="19" cy="24" rx="12" ry="7" fill="#F3C78F" stroke="#8C5D34" strokeWidth={1.4} />
          <Polygon points="9,19 10,12 15,17" fill="#F3C78F" stroke="#8C5D34" strokeWidth={1.2} />
          <Polygon points="19,17 23,12 24,19" fill="#F3C78F" stroke="#8C5D34" strokeWidth={1.2} />
          <Circle cx="16.5" cy="21.5" r="6.5" fill="#F7D5A6" stroke="#8C5D34" strokeWidth={1.4} />
          <Path d="M13 21.5 Q14.5 23 16 21.5 M18 21.5 Q19.5 23 21 21.5" stroke="#5A3C24" strokeWidth={1.3} fill="none" strokeLinecap="round" />
        </Svg>
      );
    case 'stacked_books':
      return (
        <Svg width={34} height={34} viewBox="0 0 36 36">
          <Rect x="5" y="23" width="26" height="6.5" rx="2" fill="#6E9E82" stroke="#476B56" strokeWidth={1.3} />
          <Rect x="7" y="17" width="22" height="6" rx="2" fill="#E3B985" stroke="#9C7444" strokeWidth={1.3} />
          <Rect x="9" y="11.5" width="18" height="5.5" rx="2" fill="#7D9EB5" stroke="#4D6C82" strokeWidth={1.3} />
        </Svg>
      );
    case 'succulent_mini':
      return (
        <Svg width={34} height={34} viewBox="0 0 36 36">
          <Path d="M11 21 H25 L23 30 H13 Z" fill="#F5F1E8" stroke="#A69D8E" strokeWidth={1.4} />
          <Ellipse cx="18" cy="17" rx="8" ry="4.5" fill="#6FB37E" stroke="#457D53" strokeWidth={1.2} />
          <Ellipse cx="13" cy="15" rx="4.5" ry="3.2" fill="#82C490" stroke="#457D53" strokeWidth={1.1} />
          <Ellipse cx="23" cy="15" rx="4.5" ry="3.2" fill="#82C490" stroke="#457D53" strokeWidth={1.1} />
          <Circle cx="18" cy="13.5" r="3.8" fill="#9ED8A8" stroke="#457D53" strokeWidth={1.1} />
        </Svg>
      );
    case 'vintage_radio':
      return (
        <Svg width={34} height={34} viewBox="0 0 36 36">
          <Line x1="25" y1="13" x2="30" y2="5" stroke="#7A7D80" strokeWidth={1.5} strokeLinecap="round" />
          <Rect x="5" y="13" width="26" height="17" rx="4" fill="#B57E56" stroke="#6E472B" strokeWidth={1.4} />
          <Rect x="8" y="16" width="12" height="11" rx="2" fill="#E8DCC8" />
          <Rect x="22" y="16" width="6" height="4" rx="1" fill="#F8E7B4" />
          <Circle cx="25" cy="24" r="2.5" fill="#E8DCC8" stroke="#6E472B" strokeWidth={1.1} />
        </Svg>
      );
    case 'mini_lamp':
      return (
        <Svg width={34} height={34} viewBox="0 0 36 36">
          <Rect x="11" y="27" width="14" height="3.5" rx="1.8" fill="#8C6E58" />
          <Rect x="16.5" y="18" width="3" height="9" fill="#A68870" />
          <Polygon points="11,7 25,7 29,19 7,19" fill="#FFF0B3" stroke="#8C6E58" strokeWidth={1.4} />
        </Svg>
      );
    case 'candle_jar':
      return (
        <Svg width={34} height={34} viewBox="0 0 36 36">
          <Circle cx="18" cy="11" r="7" fill="#FFE28A" opacity={0.35} />
          <Path d="M18 6 C20.5 9.5 20.5 13 18 14 C15.5 13 15.5 9.5 18 6 Z" fill="#FFB84D" />
          <Rect x="11" y="15" width="14" height="15" rx="3.5" fill="#F6E6CE" stroke="#B88E62" strokeWidth={1.4} />
          <Rect x="13.5" y="20" width="9" height="5" rx="1.2" fill="#FFFFFF" />
        </Svg>
      );
    case 'photo_frame':
      return (
        <Svg width={34} height={34} viewBox="0 0 36 36">
          <Rect x="8" y="7" width="20" height="22" rx="3" fill="#C9986E" stroke="#7A5236" strokeWidth={1.5} />
          <Rect x="11" y="10" width="14" height="16" rx="1.5" fill="#EAF6F0" />
          <Path d="M11 23 Q18 17 25 23 V26 H11 Z" fill="#84C686" />
          <Circle cx="21" cy="14" r="2.2" fill="#F6C744" />
        </Svg>
      );
    case 'snow_globe':
      return (
        <Svg width={34} height={34} viewBox="0 0 36 36">
          <Rect x="10" y="25" width="16" height="5.5" rx="2" fill="#8B634A" stroke="#5A3E2D" strokeWidth={1.2} />
          <Circle cx="18" cy="16.5" r="10.5" fill="#D6EEFF" stroke="#7BA8C7" strokeWidth={1.4} />
          <Polygon points="18,10 13,22 23,22" fill="#529A67" />
          <Circle cx="14" cy="13" r="1.2" fill="#FFFFFF" />
          <Circle cx="22" cy="14" r="1.3" fill="#FFFFFF" />
        </Svg>
      );
    case 'fairy_lights':
      return (
        <Svg width={34} height={34} viewBox="0 0 36 36">
          <Path d="M4 13 Q18 24 32 13" stroke="#6E665C" strokeWidth={1.4} fill="none" />
          {[9, 18, 27].map((x, idx) => (
            <React.Fragment key={x}>
              <Circle cx={x} cy={idx === 1 ? 18.5 : 16} r="5" fill="#FFE38A" opacity={0.45} />
              <Circle cx={x} cy={idx === 1 ? 18.5 : 16} r="2.6" fill="#FFF4C2" stroke="#E8B94A" strokeWidth={1} />
            </React.Fragment>
          ))}
        </Svg>
      );
    case 'wind_chime':
      return (
        <Svg width={34} height={34} viewBox="0 0 36 36">
          <Line x1="18" y1="4" x2="18" y2="9" stroke="#8C99A0" strokeWidth={1.4} />
          <Path d="M11 19 C11 11 14 8 18 8 C22 8 25 11 25 19 Z" fill="#C4E8FA" stroke="#5A8EA8" strokeWidth={1.4} />
          <Line x1="18" y1="19" x2="18" y2="25" stroke="#7A8A94" strokeWidth={1.3} />
          <Rect x="15" y="24" width="6" height="8" rx="1.2" fill="#FCE4C8" stroke="#C49A6C" strokeWidth={1.1} />
        </Svg>
      );
    case 'hanging_ivy':
      return (
        <Svg width={34} height={34} viewBox="0 0 36 36">
          <Path d="M12 5 Q15 17 11 30 M24 5 Q21 16 25 28" stroke="#4D8B55" strokeWidth={1.6} fill="none" />
          <Ellipse cx="9" cy="12" rx="4" ry="2.4" fill="#6BB373" />
          <Ellipse cx="16" cy="20" rx="4" ry="2.4" fill="#82C490" />
          <Ellipse cx="21" cy="13" rx="4" ry="2.4" fill="#7CC482" />
          <Ellipse cx="27" cy="22" rx="4" ry="2.4" fill="#6BB373" />
        </Svg>
      );
  }
}

export function DecorModal({
  visible,
  streakDays,
  potStyle,
  wallPattern,
  wallColor,
  frameStyle,
  equippedDecor,
  onSelectPot,
  onSelectWallPattern,
  onSelectWallColor,
  onSelectFrameStyle,
  onToggleDecor,
  onClose,
}: DecorModalProps) {
  const { colors } = useTheme();
  const [category, setCategory] = useState<DecorCategory>('all');
  const [sillFilter, setSillFilter] = useState<SillSlotFilter>('all');

  const activeWallColor =
    WALL_COLORS.find((w) => w.key === wallColor) ?? WALL_COLORS[0];

  const filteredSillItems =
    sillFilter === 'all'
      ? DECOR_ITEMS
      : DECOR_ITEMS.filter((item) => item.slot === sillFilter);

  const showWall = category === 'all' || category === 'wall';
  const showFrame = category === 'all' || category === 'frame';
  const showPot = category === 'all' || category === 'pot';
  const showSill = category === 'all' || category === 'sill';

  const equippedCount =
    (equippedDecor.left ? 1 : 0) +
    (equippedDecor.right ? 1 : 0) +
    (equippedDecor.top ? 1 : 0);

  return (
    <ModalSheet visible={visible} onRequestClose={onClose}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <Text style={[styles.title, { color: colors.ink }]}>
            Trang trí góc cửa sổ
          </Text>
          <Text style={[styles.subTitle, { color: colors.muted }]}>
            Chuỗi {streakDays} ngày · Đang đặt {equippedCount}/3 món bệ cửa
          </Text>
        </View>
      </View>

      {/* Category Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        style={styles.filterScroll}
      >
        {CATEGORIES.map((cat) => {
          const active = category === cat.key;
          return (
            <Pressable
              key={cat.key}
              onPress={() => setCategory(cat.key)}
              style={[
                styles.filterPill,
                {
                  backgroundColor: active ? colors.roseStrong : colors.surface,
                  borderColor: active ? colors.roseStrong : colors.line,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterPillText,
                  { color: active ? '#FFFFFF' : colors.ink },
                ]}
              >
                {cat.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Scrollable Decor Sections */}
      <ScrollView
        style={styles.bodyScroll}
        contentContainerStyle={styles.bodyContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Wall Pattern & Wall Color */}
        {showWall && (
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.ink }]}>
              Chất liệu bức tường
            </Text>
            <View style={styles.grid2}>
              {WALL_PATTERNS.map((wp) => {
                const active = wallPattern === wp.key;
                return (
                  <Pressable
                    key={wp.key}
                    onPress={() => onSelectWallPattern(wp.key)}
                    style={[
                      styles.patternCard,
                      {
                        backgroundColor: active ? colors.rose : colors.surface,
                        borderColor: active ? colors.roseStrong : colors.line,
                      },
                    ]}
                  >
                    <WallPatternPreview
                      pattern={wp.key}
                      base={activeWallColor.base}
                      accent={activeWallColor.accent}
                      mortar={activeWallColor.mortar}
                    />
                    <View style={styles.patternInfo}>
                      <Text style={[styles.cardName, { color: colors.ink }]}>
                        {wp.label}
                      </Text>
                      <Text style={[styles.cardMeta, { color: colors.muted }]}>
                        {wp.desc}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.subSectionLabel, { color: colors.ink }]}>
              Màu bức tường
            </Text>
            <View style={styles.swatchRow}>
              {WALL_COLORS.map((wc) => {
                const active = wallColor === wc.key;
                return (
                  <Pressable
                    key={wc.key}
                    onPress={() => onSelectWallColor(wc.key)}
                    style={[
                      styles.swatchCard,
                      {
                        backgroundColor: active ? colors.rose : colors.surface,
                        borderColor: active ? colors.roseStrong : colors.line,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.colorCircle,
                        {
                          backgroundColor: wc.swatch,
                          borderColor: active ? colors.roseStrong : 'rgba(0,0,0,0.12)',
                        },
                      ]}
                    />
                    <Text style={[styles.swatchLabel, { color: colors.ink }]}>
                      {wc.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {/* 2. Window Frame & Awning */}
        {showFrame && (
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.ink }]}>
              Khung cửa & Mái hiên
            </Text>
            <View style={styles.swatchRow}>
              {WINDOW_FRAME_STYLES.map((fr) => {
                const active = frameStyle === fr.key;
                return (
                  <Pressable
                    key={fr.key}
                    onPress={() => onSelectFrameStyle(fr.key)}
                    style={[
                      styles.swatchCard,
                      {
                        backgroundColor: active ? colors.rose : colors.surface,
                        borderColor: active ? colors.roseStrong : colors.line,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.frameSwatch,
                        {
                          backgroundColor: fr.awningLight,
                          borderColor: fr.frameMid,
                        },
                      ]}
                    />
                    <Text style={[styles.swatchLabel, { color: colors.ink }]}>
                      {fr.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {/* 3. Pot Styles (6 styles) */}
        {showPot && (
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.ink }]}>
              Kiểu chậu cây ({POT_STYLES.length} mẫu)
            </Text>
            <View style={styles.grid3}>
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
                    <PotPreview pot={pot} />
                    <Text style={[styles.potName, { color: colors.ink }]}>
                      {pot.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {/* 4. Sill & Hanging Decor Items (12 items with slot sub-filter) */}
        {showSill && (
          <View style={styles.section}>
            <View style={styles.sillHeader}>
              <Text style={[styles.sectionLabel, { color: colors.ink, marginBottom: 0 }]}>
                Đồ đặt bệ cửa & Treo khung
              </Text>
            </View>

            <View style={styles.subFilterRow}>
              {SILL_FILTERS.map((sf) => {
                const active = sillFilter === sf.key;
                return (
                  <Pressable
                    key={sf.key}
                    onPress={() => setSillFilter(sf.key)}
                    style={[
                      styles.subFilterChip,
                      {
                        backgroundColor: active ? colors.rose : 'transparent',
                        borderColor: active ? colors.roseStrong : colors.line,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.subFilterText,
                        { color: active ? colors.sageStrong : colors.muted },
                      ]}
                    >
                      {sf.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.grid2}>
              {filteredSillItems.map((item) => {
                const unlocked = streakDays >= item.unlockStreakDays;
                const isEquipped = equippedDecor[item.slot] === item.code;
                const pct =
                  item.unlockStreakDays > 0
                    ? Math.min(
                        100,
                        Math.round((streakDays / item.unlockStreakDays) * 100)
                      )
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
                        borderColor: isEquipped ? colors.roseStrong : colors.line,
                        opacity: unlocked ? 1 : 0.72,
                      },
                    ]}
                  >
                    <DecorItemIcon code={item.code} />
                    <Text style={[styles.cardName, { color: colors.ink, textAlign: 'center' }]}>
                      {item.name}
                    </Text>
                    <Text
                      style={[
                        styles.cardMeta,
                        {
                          color: isEquipped ? colors.sageStrong : colors.muted,
                          textAlign: 'center',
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
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Button label="Xong" onPress={onClose} textStyle={{ color: '#FFFFFF' }} />
      </View>
    </ModalSheet>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  headerLeft: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 2,
  },
  subTitle: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  filterScroll: {
    marginBottom: 12,
    flexGrow: 0,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 7,
    paddingRight: 8,
  },
  filterPill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 99,
    borderWidth: 1.3,
  },
  filterPillText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  bodyScroll: {
    maxHeight: 430,
  },
  bodyContent: {
    paddingBottom: 6,
  },
  section: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 9,
  },
  subSectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 8,
  },
  grid2: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  grid3: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  patternCard: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderRadius: radii.md,
    borderWidth: 1.4,
    paddingVertical: 9,
    paddingHorizontal: 9,
  },
  patternInfo: {
    flex: 1,
  },
  swatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  swatchCard: {
    width: '31.2%',
    borderRadius: 14,
    borderWidth: 1.4,
    paddingVertical: 9,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 5,
  },
  colorCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.8,
  },
  frameSwatch: {
    width: 28,
    height: 22,
    borderRadius: 5,
    borderWidth: 3,
  },
  swatchLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  potCard: {
    width: '31.2%',
    borderRadius: 16,
    borderWidth: 1.4,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 5,
  },
  potName: {
    fontSize: 11.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  sillHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  subFilterRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 10,
  },
  subFilterChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
    borderWidth: 1.2,
  },
  subFilterText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  decorCard: {
    width: '48.5%',
    borderRadius: radii.md,
    borderWidth: 1.4,
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 4,
  },
  cardName: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  cardMeta: {
    fontSize: 11,
    fontWeight: '600',
  },
  footer: {
    marginTop: 6,
  },
});
