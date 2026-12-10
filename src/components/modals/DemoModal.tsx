import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CARE_SLOTS, CareSlot, SEASONS, Season } from '../../constants/game';
import { WeatherCondition } from '../../hooks/useRealtimeWeather';
import { MUSIC_STYLE_LABELS, MusicStyle } from '../../services/soundEngine';
import { THEME_PRESETS, radii, useTheme } from '../../theme/tokens';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ModalSheet } from '../ui/ModalSheet';

const WEATHER_OPTIONS: { key: WeatherCondition | null; label: string }[] = [
  { key: null, label: 'Live' },
  { key: 'sunny', label: 'Nắng đẹp' },
  { key: 'mild_sun', label: 'Nắng dịu' },
  { key: 'cloudy', label: 'Nhiều mây' },
  { key: 'pre_rain', label: 'Chuyển mưa' },
  { key: 'mist', label: 'Sương mù' },
  { key: 'drizzle', label: 'Mưa phùn' },
  { key: 'rain', label: 'Mưa rào' },
  { key: 'storm', label: 'Giông' },
];

const SEASON_OPTIONS: { key: Season | null; label: string }[] = [
  { key: null, label: 'Auto' },
  ...SEASONS.map((s) => ({ key: s.key, label: s.label })),
];

interface DemoModalProps {
  visible: boolean;
  day: number;
  currentSlot: CareSlot;
  seasonOverride: Season | null;
  weatherOverride: WeatherCondition | null;
  completedSlotsCount: number;
  harvestedTotal: number;
  seeds: number;
  stock: number;
  windSpeedKmh: number | null;
  windLabel: string;
  musicEnabled: boolean;
  ambienceEnabled: boolean;
  musicStyle: MusicStyle;
  onSelectSlot: (slot: CareSlot) => void;
  onSelectSeason: (season: Season | null) => void;
  onSelectWeather: (weather: WeatherCondition | null) => void;
  onSelectMusicStyle: (style: MusicStyle) => void;
  onToggleMusic: () => void;
  onToggleAmbience: () => void;
  onCompleteToday: () => void;
  onAddSeeds: () => void;
  onNextDay: () => void;
  onSimFiveDays: () => void;
  onReset: () => void;
  onLogout: () => void;
  onClose: () => void;
}

export function DemoModal({
  visible,
  day,
  currentSlot,
  seasonOverride,
  weatherOverride,
  completedSlotsCount,
  harvestedTotal,
  seeds,
  stock,
  windSpeedKmh,
  windLabel,
  musicEnabled,
  ambienceEnabled,
  musicStyle,
  onSelectSlot,
  onSelectSeason,
  onSelectWeather,
  onSelectMusicStyle,
  onToggleMusic,
  onToggleAmbience,
  onCompleteToday,
  onAddSeeds,
  onNextDay,
  onSimFiveDays,
  onReset,
  onLogout,
  onClose,
}: DemoModalProps) {
  const { colors, presetKey, setPresetKey } = useTheme();

  return (
    <ModalSheet visible={visible} onRequestClose={onClose}>
      <Text style={[styles.title, { color: colors.ink }]}>
        Bảng điều khiển demo
      </Text>

      <Card style={styles.statsCard}>
        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.ink }]}>Ngày hiện tại</Text>
          <Text style={[styles.value, { color: colors.ink }]}>Ngày {day}</Text>
        </View>
        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.ink }]}>Cữ hôm nay</Text>
          <Text style={[styles.value, { color: colors.ink }]}>
            {completedSlotsCount}/3 cữ
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.ink }]}>Hoa đã thu hoạch</Text>
          <Text style={[styles.value, { color: colors.ink }]}>
            {harvestedTotal} (mốc 20 mở quà thật)
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.ink }]}>Hạt giống đổi hoa</Text>
          <Text style={[styles.value, { color: colors.ink }]}>{seeds} hạt</Text>
        </View>
        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.ink }]}>Sức gió thực tế</Text>
          <Text style={[styles.value, { color: colors.ink }]}>
            {windSpeedKmh !== null ? `${windSpeedKmh} km/h · ` : ''}
            {windLabel}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.ink }]}>Kho quà thật</Text>
          <Text style={[styles.value, { color: colors.ink }]}>{stock}</Text>
        </View>
      </Card>

      {/* Switch Time Slot for Testing */}
      <Text style={[styles.sectionLabel, { color: colors.muted }]}>
        Đổi khung giờ (xem bầu trời & cữ chăm)
      </Text>
      <View style={styles.slotRow}>
        {CARE_SLOTS.map((slot) => {
          const active = currentSlot === slot.key;
          return (
            <Pressable
              key={slot.key}
              onPress={() => onSelectSlot(slot.key)}
              style={[
                styles.slotBtn,
                {
                  backgroundColor: active ? colors.rose : colors.surface,
                  borderColor: active ? colors.roseStrong : colors.line,
                },
              ]}
            >
              <Text
                style={[
                  styles.slotBtnText,
                  { color: active ? colors.buttonInk : colors.ink },
                ]}
              >
                {slot.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Switch Season */}
      <Text style={[styles.sectionLabel, { color: colors.muted }]}>
        Mùa (Auto = theo tháng thực tế · tăng tỷ lệ hoa theo mùa)
      </Text>
      <View style={styles.slotRow}>
        {SEASON_OPTIONS.map((opt) => {
          const active = seasonOverride === opt.key;
          return (
            <Pressable
              key={opt.label}
              onPress={() => onSelectSeason(opt.key)}
              style={[
                styles.slotBtn,
                {
                  backgroundColor: active ? colors.rose : colors.surface,
                  borderColor: active ? colors.roseStrong : colors.line,
                },
              ]}
            >
              <Text
                style={[
                  styles.slotBtnText,
                  { color: active ? colors.buttonInk : colors.ink },
                ]}
              >
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Switch Weather (Realtime Live or Demo Override) */}
      <Text style={[styles.sectionLabel, { color: colors.muted }]}>
        Thời tiết ngoài cửa sổ (Live = thời tiết thật)
      </Text>
      <View style={styles.weatherGrid}>
        {WEATHER_OPTIONS.map((opt) => {
          const active = weatherOverride === opt.key;
          return (
            <Pressable
              key={opt.label}
              onPress={() => onSelectWeather(opt.key)}
              style={[
                styles.weatherBtn,
                {
                  backgroundColor: active ? colors.rose : colors.surface,
                  borderColor: active ? colors.roseStrong : colors.line,
                },
              ]}
            >
              <Text
                style={[
                  styles.weatherBtnText,
                  { color: active ? colors.buttonInk : colors.ink },
                ]}
              >
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Select App Color Theme */}
      <Text style={[styles.sectionLabel, { color: colors.muted }]}>
        Tông màu giao diện
      </Text>
      <View style={styles.weatherGrid}>
        {THEME_PRESETS.map((preset) => {
          const active = presetKey === preset.key;
          return (
            <Pressable
              key={preset.key}
              onPress={() => setPresetKey(preset.key)}
              style={[
                styles.weatherBtn,
                styles.themeBtn,
                {
                  backgroundColor: active ? colors.rose : colors.surface,
                  borderColor: active ? colors.roseStrong : colors.line,
                },
              ]}
            >
              <View
                style={[
                  styles.themeDot,
                  { backgroundColor: preset.swatch },
                ]}
              />
              <Text
                style={[
                  styles.weatherBtnText,
                  { color: active ? colors.buttonInk : colors.ink },
                ]}
              >
                {preset.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Select Background Music Style */}
      <Text style={[styles.sectionLabel, { color: colors.muted }]}>
        Kiểu nhạc nền (6 giai điệu)
      </Text>
      <View style={styles.weatherGrid}>
        {(Object.keys(MUSIC_STYLE_LABELS) as MusicStyle[]).map((style) => {
          const active = musicStyle === style;
          return (
            <Pressable
              key={style}
              onPress={() => onSelectMusicStyle(style)}
              style={[
                styles.weatherBtn,
                {
                  backgroundColor: active ? colors.rose : colors.surface,
                  borderColor: active ? colors.roseStrong : colors.line,
                },
              ]}
            >
              <Text
                style={[
                  styles.weatherBtnText,
                  { color: active ? colors.buttonInk : colors.ink },
                ]}
              >
                {MUSIC_STYLE_LABELS[style]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Button
        label={`Nhạc nền: ${musicEnabled ? 'Đang bật' : 'Đang tắt'}`}
        variant="secondary"
        onPress={onToggleMusic}
      />
      <Button
        label={`Âm thanh thời tiết & hiệu ứng: ${ambienceEnabled ? 'Đang bật' : 'Đang tắt'}`}
        variant="secondary"
        onPress={onToggleAmbience}
      />
      <Button label="Hoàn thành nhanh 3 cữ (Nở hoa ngay)" onPress={onCompleteToday} />
      <Button label="+1 Hạt giống ngẫu nhiên (test)" variant="secondary" onPress={onAddSeeds} />
      <Button label="Tua sang ngày tiếp theo" variant="secondary" onPress={onNextDay} />
      <Button label="Tua nhanh 5 ngày (+5 hoa)" variant="secondary" onPress={onSimFiveDays} />
      <Button label="Đặt lại tất cả" variant="secondary" onPress={onReset} />
      <Button label="Đăng xuất / Đổi tài khoản" variant="secondary" onPress={onLogout} />
      <Button label="Đóng" variant="secondary" onPress={onClose} />
    </ModalSheet>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 10,
  },
  statsCard: {
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3.5,
    gap: 10,
  },
  label: {
    fontSize: 13.5,
  },
  value: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  sectionLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 4,
    marginBottom: 6,
  },
  slotRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4,
  },
  slotBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radii.md,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  slotBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  weatherGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 6,
  },
  weatherBtn: {
    width: '31%',
    paddingVertical: 9,
    borderRadius: radii.md,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  weatherBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  themeBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 6,
  },
  themeDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
  },
});
