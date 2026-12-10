import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { BottomNav } from './src/components/garden/BottomNav';
import { DecorModal } from './src/components/modals/DecorModal';
import { DemoModal } from './src/components/modals/DemoModal';
import { GiftModal } from './src/components/modals/GiftModal';
import { OnboardingModal } from './src/components/modals/OnboardingModal';
import { AppIcon } from './src/components/ui/AppIcon';
import { Button } from './src/components/ui/Button';
import { ModalSheet } from './src/components/ui/ModalSheet';
import { Toast } from './src/components/ui/Toast';
import {
  CARE_SLOTS,
  Season,
  WIND_LABELS,
  getCurrentSeason,
  getRealtimeWindStrength,
  getWindStrengthFromWeather,
} from './src/constants/game';
import { useAuthStore } from './src/hooks/useAuthStore';
import { useCatalogStore } from './src/hooks/useCatalogStore';
import { useGameStore } from './src/hooks/useGameStore';
import {
  WeatherCondition,
  getWeatherLabel,
  useRealtimeWeather,
} from './src/hooks/useRealtimeWeather';
import { useSoundscape } from './src/hooks/useSoundscape';
import { AdminScreen } from './src/screens/AdminScreen';
import { CollectionScreen } from './src/screens/CollectionScreen';
import { ExchangeScreen } from './src/screens/ExchangeScreen';
import { GardenScreen } from './src/screens/GardenScreen';
import { JournalScreen } from './src/screens/JournalScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { useTheme } from './src/theme/tokens';

export default function App() {
  const { colors, isDark } = useTheme();
  const auth = useAuthStore();
  const catalog = useCatalogStore();

  const [seasonOverride, setSeasonOverride] = useState<Season | null>(null);
  const activeSeason = seasonOverride ?? getCurrentSeason();
  const { state, actions } = useGameStore(
    activeSeason,
    catalog.activeFlowers,
    auth.user?.id
  );
  const { weather: liveWeather } = useRealtimeWeather();
  const [weatherOverride, setWeatherOverride] = useState<WeatherCondition | null>(null);
  const [bannerDismissedSlot, setBannerDismissedSlot] = useState<string | null>(null);

  const activeWeatherCondition = weatherOverride ?? liveWeather.condition;
  const activeWindStrength = weatherOverride
    ? getWindStrengthFromWeather(weatherOverride)
    : getRealtimeWindStrength(
        liveWeather.windSpeedKmh,
        liveWeather.windGustKmh,
        activeWeatherCondition
      );

  const sound = useSoundscape(
    activeWeatherCondition,
    activeWindStrength,
    state.currentSlot,
    state.fx
  );

  // Tự hiện lại thông báo mỗi khi sang khung giờ mới hoặc mới đăng nhập
  useEffect(() => {
    if (auth.user && state.hasJournalNotification) {
      setBannerDismissedSlot(null);
    }
  }, [auth.user, state.currentSlot, state.hasJournalNotification]);

  if (auth.loading) {
    return <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.bg }]} />;
  }

  if (!auth.user) {
    return (
      <LoginScreen
        googleLoading={auth.googleLoading}
        onLogin={auth.login}
        onGoogleLogin={auth.loginWithGoogle}
        onQuickLogin={auth.quickLogin}
      />
    );
  }

  const activeWeatherLabel = weatherOverride
    ? `${getWeatherLabel(weatherOverride)} (Demo)`
    : liveWeather.locationName
    ? `${liveWeather.label} · ${liveWeather.locationName}`
    : liveWeather.label;

  const canOpenSettings =
    !auth.isAdmin || auth.user.permissions.useDemoTools;
  const activeSlotInfo =
    CARE_SLOTS.find((s) => s.key === state.currentSlot) ?? CARE_SLOTS[0];
  const showSlotBanner =
    state.hasJournalNotification &&
    state.onboardingStep >= 3 &&
    state.tab !== 'journal' &&
    bannerDismissedSlot !== `${state.day}-${state.currentSlot}`;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.bg }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <View style={styles.appFrame}>
        {/* Floating Sound & Settings Buttons */}
        <Pressable
          accessibilityLabel={sound.soundOn ? 'Tắt âm thanh' : 'Bật âm thanh'}
          onPress={sound.toggleSound}
          style={({ pressed }) => [
            styles.soundBtn,
            {
              backgroundColor: 'rgba(255, 255, 255, 0.92)',
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <AppIcon name={sound.soundOn ? 'sound_on' : 'sound_off'} size={21} />
        </Pressable>

        {canOpenSettings && (
          <Pressable
            accessibilityLabel="Bảng điều khiển & tài khoản"
            onPress={() => actions.setDemoModal(true)}
            style={({ pressed }) => [
              styles.gearBtn,
              {
                backgroundColor: 'rgba(255, 255, 255, 0.92)',
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <AppIcon name="settings" size={21} />
          </Pressable>
        )}

        {/* Active Screen */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {state.tab === 'garden' && (
            <GardenScreen
              completedSlotsCount={state.completedSlotsCount}
              currentSlot={state.currentSlot}
              slotClaimed={state.currentSlotClaimed}
              waterDone={state.currentSlotWaterDone}
              fertilizerDone={state.currentSlotFertilizerDone}
              streakDays={state.streakDays}
              potStyle={state.potStyle}
              wallPattern={state.wallPattern}
              wallColor={state.wallColor}
              frameStyle={state.frameStyle}
              equippedDecor={state.equippedDecor}
              currentPlant={state.currentPlant}
              season={activeSeason}
              windStrength={activeWindStrength}
              weatherCondition={activeWeatherCondition}
              temperature={liveWeather.temperature}
              weatherLabel={activeWeatherLabel}
              stage={state.stage}
              happy={state.happy}
              fx={state.fx}
              ready={state.ready}
              totalSeedsInBag={state.totalSeedsInBag}
              onCare={actions.care}
              onHarvest={actions.openHarvestModal}
              onOpenSeedBag={() => actions.setTab('collection')}
              onOpenJournal={() => actions.setTab('journal')}
              onOpenDecor={() => actions.setDecorModal(true)}
              onApplyRoomPreset={(preset) => {
                actions.setWallPattern(preset.wallPattern);
                actions.setWallColor(preset.wallColor);
                actions.setFrameStyle(preset.frameStyle);
                actions.setPotStyle(preset.potStyle);
              }}
            />
          )}

          {state.tab === 'journal' && (
            <JournalScreen
              day={state.day}
              completedSlotsCount={state.completedSlotsCount}
              logs={state.logs}
              currentSlot={state.currentSlot}
              slotClaimed={state.slotClaimed}
              slotActions={state.slotActions}
              onClaimCurrentSlot={actions.claimCurrentSlot}
              onGoToGarden={() => actions.setTab('garden')}
            />
          )}

          {state.tab === 'collection' && (
            <CollectionScreen
              flowers={catalog.activeFlowers}
              unlockedNames={state.collection}
              seedBag={state.seedBag}
              currentPlantCode={state.currentPlant.code}
              onPlantSeed={actions.plantSeedFromBag}
            />
          )}

          {state.tab === 'gifts' && (
            <ExchangeScreen
              userName={auth.user.displayName}
              flowers={catalog.activeFlowers}
              unlockedNames={state.collection}
              seedBag={state.seedBag}
              totalSeedsInBag={state.totalSeedsInBag}
              tradeOffers={state.tradeOffers}
              onAcceptTrade={actions.acceptTradeOffer}
              onCreateTrade={actions.createTradeOffer}
              onCancelTrade={actions.cancelTradeOffer}
            />
          )}

          {state.tab === 'admin' && auth.isAdmin && (
            <AdminScreen
              user={auth.user}
              flowers={catalog.flowers}
              items={catalog.items}
              onToggleFlower={catalog.toggleFlowerActive}
              onAddFlower={catalog.addFlower}
              onToggleItem={catalog.toggleItemActive}
              onAdjustItemStock={catalog.adjustItemStock}
              onAddItem={catalog.addItem}
              onTogglePermission={auth.toggleAdminPermission}
              onActivateAllPermissions={auth.activateAllAdminPermissions}
              onLogout={() => {
                actions.setTab('garden');
                auth.logout();
              }}
            />
          )}
        </ScrollView>

        {/* Bottom Navigation */}
        <BottomNav
          activeTab={state.tab}
          hasUnreadGifts={state.hasUnreadGifts}
          hasJournalAlert={state.hasJournalNotification}
          isAdmin={auth.isAdmin}
          onSelect={actions.setTab}
        />

        {/* Floating Toast */}
        <Toast message={state.toastMessage} />

        {/* On-Brand Botanical Time-Slot Notice Modal */}
        <ModalSheet
          visible={showSlotBanner}
          centered
          onRequestClose={() =>
            setBannerDismissedSlot(`${state.day}-${state.currentSlot}`)
          }
        >
          <View style={styles.noticeWrap}>
            <View style={[styles.noticeEmblem, { backgroundColor: colors.rose }]}>
              <AppIcon name="garden" size={38} />
            </View>

            <View style={[styles.noticeTag, { backgroundColor: colors.surface, borderColor: colors.line }]}>
              <Text style={[styles.noticeTagText, { color: colors.sageStrong }]}>
                Cữ {activeSlotInfo.label} · {activeSlotInfo.timeRange}
              </Text>
            </View>

            <Text style={[styles.noticeTitle, { color: colors.ink }]}>
              Đến giờ chăm cây rồi!
            </Text>
            <Text style={[styles.noticeDesc, { color: colors.muted }]}>
              Vào Nhật ký nhận lượt chăm miễn phí cho khung giờ này nhé.
            </Text>

            <View style={styles.noticeRewards}>
              <View style={[styles.noticeRewardPill, { backgroundColor: colors.lilac }]}>
                <AppIcon name="water" size={24} />
                <Text style={[styles.noticeRewardText, { color: colors.buttonInk }]}>
                  1 Tưới nước
                </Text>
              </View>
              <View style={[styles.noticeRewardPill, { backgroundColor: colors.peach }]}>
                <AppIcon name="fertilizer" size={24} />
                <Text style={[styles.noticeRewardText, { color: colors.buttonInk }]}>
                  1 Bón phân
                </Text>
              </View>
            </View>

            <Button
              label="Vào Nhật ký nhận lượt"
              onPress={() => {
                setBannerDismissedSlot(`${state.day}-${state.currentSlot}`);
                actions.setTab('journal');
              }}
              textStyle={{ color: '#FFFFFF' }}
            />
            <Pressable
              onPress={() =>
                setBannerDismissedSlot(`${state.day}-${state.currentSlot}`)
              }
              style={styles.noticeLaterBtn}
            >
              <Text style={[styles.noticeLaterText, { color: colors.muted }]}>
                Để sau
              </Text>
            </Pressable>
          </View>
        </ModalSheet>

        {/* Overlays / Modals */}
        <OnboardingModal
          step={state.onboardingStep}
          onNext={() => actions.setOnboardingStep((s) => s + 1)}
        />

        <GiftModal
          gift={state.giftModal}
          stock={state.stock}
          onOpenGift={actions.triggerOpenGiftBox}
          onGoToGifts={actions.goToGiftsAfterHarvest}
          onReplant={actions.replant}
        />

        <DecorModal
          visible={state.decorModal}
          streakDays={state.streakDays}
          potStyle={state.potStyle}
          wallPattern={state.wallPattern}
          wallColor={state.wallColor}
          frameStyle={state.frameStyle}
          equippedDecor={state.equippedDecor}
          onSelectPot={actions.setPotStyle}
          onSelectWallPattern={actions.setWallPattern}
          onSelectWallColor={actions.setWallColor}
          onSelectFrameStyle={actions.setFrameStyle}
          onToggleDecor={actions.toggleDecorItem}
          onClose={() => actions.setDecorModal(false)}
        />

        <DemoModal
          visible={state.demoModal}
          day={state.day}
          currentSlot={state.currentSlot}
          seasonOverride={seasonOverride}
          weatherOverride={weatherOverride}
          completedSlotsCount={state.completedSlotsCount}
          harvestedTotal={state.harvestedTotal}
          seeds={state.totalSeedsInBag}
          stock={state.stock}
          windSpeedKmh={weatherOverride ? null : liveWeather.windSpeedKmh}
          windLabel={WIND_LABELS[activeWindStrength]}
          musicEnabled={sound.musicEnabled}
          ambienceEnabled={sound.ambienceEnabled}
          musicStyle={sound.musicStyle}
          onSelectSlot={actions.setCurrentSlot}
          onSelectSeason={setSeasonOverride}
          onSelectWeather={setWeatherOverride}
          onSelectMusicStyle={sound.setMusicStyle}
          onToggleMusic={sound.toggleMusic}
          onToggleAmbience={sound.toggleAmbience}
          onCompleteToday={actions.completeAllSlotsToday}
          onAddSeeds={actions.addDemoRandomSeed}
          onNextDay={() => actions.nextDay()}
          onSimFiveDays={() => actions.simulateDays(5)}
          onReset={actions.resetAll}
          onLogout={() => {
            actions.setDemoModal(false);
            actions.setTab('garden');
            auth.logout();
          }}
          onClose={() => actions.setDemoModal(false)}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  appFrame: {
    flex: 1,
    width: '100%',
    maxWidth: 410,
    alignSelf: 'center',
    position: 'relative',
  },
  soundBtn: {
    position: 'absolute',
    top: Platform.OS === 'web' ? 50 : Platform.OS === 'android' ? 46 : 22,
    right: 78,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#E2EAE5',
    shadowColor: '#2C3E35',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 4,
  },
  gearBtn: {
    position: 'absolute',
    top: Platform.OS === 'web' ? 50 : Platform.OS === 'android' ? 46 : 22,
    right: 30,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#E2EAE5',
    shadowColor: '#2C3E35',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 4,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'web' ? 36 : Platform.OS === 'android' ? 32 : 8,
    paddingBottom: 96,
  },
  noticeWrap: {
    alignItems: 'center',
    width: '100%',
    paddingTop: 4,
  },
  noticeEmblem: {
    width: 68,
    height: 68,
    borderRadius: 34,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  noticeTag: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 99,
    borderWidth: 1,
    marginBottom: 10,
  },
  noticeTagText: {
    fontSize: 12,
    fontWeight: '700',
  },
  noticeTitle: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 5,
  },
  noticeDesc: {
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  noticeRewards: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginBottom: 6,
  },
  noticeRewardPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 18,
  },
  noticeRewardText: {
    fontSize: 13,
    fontWeight: '700',
  },
  noticeLaterBtn: {
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  noticeLaterText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
