import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Badge } from '../components/ui/Badge';
import { CARE_SLOTS, CareSlot } from '../constants/game';
import { SlotActionState } from '../hooks/useGameStore';
import { radii, useTheme } from '../theme/tokens';
import { CareLog } from '../types/game';

interface JournalScreenProps {
  day: number;
  completedSlotsCount: number;
  logs: CareLog[];
  currentSlot: CareSlot;
  slotClaimed: Record<CareSlot, boolean>;
  slotActions: Record<CareSlot, SlotActionState>;
  onClaimCurrentSlot: () => void;
  onGoToGarden: () => void;
}

function SlotTimeIcon({ slot }: { slot: CareSlot }) {
  if (slot === 'noon') {
    return (
      <View style={[styles.slotIconCircle, { backgroundColor: '#FFF2CC' }]}>
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="5" fill="#F5B82E" stroke="#8C6214" strokeWidth={1.6} />
          <Path
            d="M12 2.5V5M12 19V21.5M2.5 12H5M19 12H21.5M5.3 5.3L7 7M17 17L18.7 18.7M18.7 5.3L17 7M7 17L5.3 18.7"
            stroke="#C98A1A"
            strokeWidth={1.7}
            strokeLinecap="round"
          />
        </Svg>
      </View>
    );
  }
  if (slot === 'afternoon') {
    return (
      <View style={[styles.slotIconCircle, { backgroundColor: '#FFE5D0' }]}>
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 16H20"
            stroke="#A65E32"
            strokeWidth={1.8}
            strokeLinecap="round"
          />
          <Path
            d="M7 16C7 13.2 9.2 11 12 11C14.8 11 17 13.2 17 16"
            fill="#F49D52"
            stroke="#8C4B24"
            strokeWidth={1.6}
          />
          <Path
            d="M12 5V7.5M5.5 9.5L7.2 11M18.5 9.5L16.8 11"
            stroke="#D17B38"
            strokeWidth={1.7}
            strokeLinecap="round"
          />
        </Svg>
      </View>
    );
  }
  return (
    <View style={[styles.slotIconCircle, { backgroundColor: '#E1EAF7' }]}>
      <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
        <Path
          d="M18.5 14.5A6.8 6.8 0 0 1 9.5 5.5A7 7 0 1 0 18.5 14.5Z"
          fill="#6C92C7"
          stroke="#2E4A73"
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
        <Circle cx="17" cy="6.5" r="1.2" fill="#E6B84C" />
      </Svg>
    </View>
  );
}

const SLOT_ORDER: Record<CareSlot, number> = {
  noon: 0,
  afternoon: 1,
  evening: 2,
};

export function JournalScreen({
  day,
  completedSlotsCount,
  logs,
  currentSlot,
  slotClaimed,
  slotActions,
  onClaimCurrentSlot,
  onGoToGarden,
}: JournalScreenProps) {
  const { colors } = useTheme();
  const reversed = [...logs].reverse();

  return (
    <View>
      {/* Clean Header (clear of top-right floating gear button) */}
      <View style={styles.topHeader}>
        <Text style={[styles.heading, { color: colors.ink }]}>
          Nhật ký của cây
        </Text>
        <Text style={[styles.subHeading, { color: colors.muted }]}>
          Ngày {day} · Hoàn thành {completedSlotsCount}/3 khung giờ
        </Text>
      </View>

      {/* Section 1: Daily Care Slots */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.ink }]}>
          Điểm danh khung giờ hôm nay
        </Text>
        <Text style={[styles.sectionNote, { color: colors.muted }]}>
          1 Tưới + 1 Bón / khung giờ
        </Text>
      </View>

      <View style={styles.slotList}>
        {CARE_SLOTS.map((slot) => {
          const isNow = slot.key === currentSlot;
          const isPast = SLOT_ORDER[slot.key] < SLOT_ORDER[currentSlot];
          const claimed = slotClaimed[slot.key];
          const act = slotActions[slot.key];
          const bothDone = act.water && act.fertilizer;

          return (
            <View
              key={slot.key}
              style={[
                styles.slotCard,
                {
                  backgroundColor: isNow ? '#FFFFFF' : colors.surface,
                  borderColor: isNow
                    ? colors.roseStrong
                    : claimed
                    ? '#CFE3D7'
                    : colors.line,
                  borderWidth: isNow ? 1.8 : 1.2,
                },
              ]}
            >
              <SlotTimeIcon slot={slot.key} />

              <View style={styles.slotCenter}>
                <View style={styles.slotTitleRow}>
                  <Text style={[styles.slotName, { color: colors.ink }]}>
                    Cữ {slot.label}
                  </Text>
                  <Text style={[styles.slotRange, { color: colors.muted }]}>
                    {slot.timeRange}
                  </Text>
                </View>

                <View style={styles.chipRow}>
                  <View
                    style={[
                      styles.miniChip,
                      {
                        backgroundColor: act.water ? colors.rose : colors.bg,
                        borderColor: act.water ? colors.roseStrong : colors.line,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.miniChipText,
                        { color: act.water ? colors.sageStrong : colors.muted },
                      ]}
                    >
                      {act.water ? '✓ Tưới nước' : 'Tưới nước'}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.miniChip,
                      {
                        backgroundColor: act.fertilizer ? colors.rose : colors.bg,
                        borderColor: act.fertilizer ? colors.roseStrong : colors.line,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.miniChipText,
                        { color: act.fertilizer ? colors.sageStrong : colors.muted },
                      ]}
                    >
                      {act.fertilizer ? '✓ Bón phân' : 'Bón phân'}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Right Action / Status */}
              {isNow && !claimed ? (
                <Pressable
                  onPress={onClaimCurrentSlot}
                  style={({ pressed }) => [
                    styles.claimBtn,
                    {
                      backgroundColor: colors.roseStrong,
                      opacity: pressed ? 0.88 : 1,
                    },
                  ]}
                >
                  <Text style={styles.claimBtnText}>Nhận lượt</Text>
                </Pressable>
              ) : claimed && bothDone ? (
                <View style={[styles.statusPill, { backgroundColor: colors.rose }]}>
                  <Text style={[styles.statusPillText, { color: colors.sageStrong }]}>
                    Xong ✓
                  </Text>
                </View>
              ) : claimed ? (
                <Pressable
                  onPress={onGoToGarden}
                  style={({ pressed }) => [
                    styles.goCareBtn,
                    {
                      borderColor: colors.roseStrong,
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <Text style={[styles.goCareText, { color: colors.sageStrong }]}>
                    Chăm →
                  </Text>
                </Pressable>
              ) : (
                <View style={[styles.statusPill, { backgroundColor: colors.bg }]}>
                  <Text style={[styles.statusPillText, { color: colors.muted }]}>
                    {isPast ? 'Đã qua' : 'Chưa tới'}
                  </Text>
                </View>
              )}
            </View>
          );
        })}
      </View>

      {/* Section 2: Diary Timeline */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.ink }]}>
          Ghi chép từng ngày
        </Text>
      </View>

      {reversed.length === 0 ? (
        <View
          style={[
            styles.emptyBox,
            { backgroundColor: colors.surface, borderColor: colors.line },
          ]}
        >
          <View style={[styles.emptyIconWrap, { backgroundColor: colors.rose }]}>
            <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
              <Path
                d="M5 19C5 11.2 10.2 6 19 5C18.5 13.8 13.5 19 5 19Z"
                fill="#6FBF5C"
                stroke="#2C3E35"
                strokeWidth={1.6}
                strokeLinejoin="round"
              />
              <Path
                d="M5 19L12.5 11.5"
                stroke="#2C3E35"
                strokeWidth={1.6}
                strokeLinecap="round"
              />
            </Svg>
          </View>
          <Text style={[styles.emptyTitle, { color: colors.ink }]}>
            Trang nhật ký đầu tiên đang chờ bạn
          </Text>
          <Text style={[styles.emptyBody, { color: colors.muted }]}>
            Cuối ngày, cây sẽ ghi lại cảm xúc hôm nay của nó vào đây.
          </Text>
        </View>
      ) : (
        <View style={styles.timeline}>
          {reversed.map((item, idx) => (
            <View key={item.id} style={styles.timelineRow}>
              <View style={styles.timelineRail}>
                <View
                  style={[
                    styles.timelineDot,
                    {
                      backgroundColor: item.cared
                        ? colors.roseStrong
                        : colors.line,
                    },
                  ]}
                />
                {idx < reversed.length - 1 && (
                  <View
                    style={[
                      styles.timelineLine,
                      { backgroundColor: colors.line },
                    ]}
                  />
                )}
              </View>

              <View
                style={[
                  styles.logCard,
                  { backgroundColor: colors.surface, borderColor: colors.line },
                ]}
              >
                <View style={styles.logHeader}>
                  <Text style={[styles.dayTitle, { color: colors.ink }]}>
                    Ngày {item.day}
                  </Text>
                  <Badge
                    label={item.cared ? 'Đã chăm' : 'Vắng'}
                    tone={item.cared ? 'sage' : 'rose'}
                  />
                </View>
                <Text style={[styles.body, { color: colors.ink }]}>
                  {item.message}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  topHeader: {
    paddingRight: 52,
    marginTop: 6,
    marginBottom: 16,
  },
  heading: {
    fontSize: 23,
    fontWeight: '700',
  },
  subHeading: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  sectionNote: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  slotList: {
    gap: 10,
    marginBottom: 20,
  },
  slotCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 12,
    gap: 11,
    shadowColor: '#2C3E35',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  slotIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotCenter: {
    flex: 1,
  },
  slotTitleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginBottom: 6,
  },
  slotName: {
    fontSize: 15,
    fontWeight: '700',
  },
  slotRange: {
    fontSize: 11,
    fontWeight: '600',
  },
  chipRow: {
    flexDirection: 'row',
    gap: 6,
  },
  miniChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  miniChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  claimBtn: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: radii.pill,
  },
  claimBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  goCareBtn: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    backgroundColor: '#FFFFFF',
  },
  goCareText: {
    fontSize: 12,
    fontWeight: '700',
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  statusPillText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  emptyBox: {
    borderRadius: 22,
    borderWidth: 1.3,
    paddingVertical: 26,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  emptyIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 4,
  },
  emptyBody: {
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
  },
  timeline: {
    paddingLeft: 4,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 10,
  },
  timelineRail: {
    width: 14,
    alignItems: 'center',
    paddingTop: 14,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    marginTop: 4,
    borderRadius: 1,
  },
  logCard: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1.2,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  dayTitle: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  body: {
    fontSize: 13.5,
    lineHeight: 20,
  },
});
