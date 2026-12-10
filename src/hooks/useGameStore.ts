import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import {
  CARE_SLOTS,
  CareSlot,
  DECOR_ITEMS,
  DIGITAL_COLLECTION,
  DecorItemCode,
  DigitalGiftItem,
  GROWTH_DURATION_MS,
  JOURNAL_MISS_MESSAGES,
  JOURNAL_OK_MESSAGES,
  PotStyle,
  SEASONS,
  Season,
  WallColor,
  WallPattern,
  WindowFrameStyle,
  getCurrentCareSlot,
  getCurrentSeason,
  getStageFromGrowthPercent,
  pickRandom,
} from '../constants/game';
import { ActionFx, CareLog, CareType, GiftClaim, GiftResult } from '../types/game';

export type NavTab = 'garden' | 'journal' | 'collection' | 'gifts' | 'admin';

export interface GiftModalState {
  shaking: boolean;
  result: GiftResult | null;
}

export interface TradeOffer {
  id: string;
  sellerName: string;
  sellerColor: string;
  offerCode: string;
  wantCode: string;
  note: string;
  timeAgo: string;
  isMine?: boolean;
  completed?: boolean;
}

const INITIAL_TRADES: TradeOffer[] = [
  {
    id: 'tr-1',
    sellerName: 'Minh Anh',
    sellerColor: '#D2ECD9',
    offerCode: 'tulip',
    wantCode: 'daisy',
    note: 'Mình dư hạt Tulip vàng, cần đổi 1 hạt Cúc họa mi nhé!',
    timeAgo: '3 phút trước',
  },
  {
    id: 'tr-2',
    sellerName: 'Hoàng Nam',
    sellerColor: '#DCEFFB',
    offerCode: 'lotus',
    wantCode: 'sunflower',
    note: 'Đổi hạt Sen mini lấy Hướng dương mini cho đủ bộ mùa Hè.',
    timeAgo: '14 phút trước',
  },
  {
    id: 'tr-3',
    sellerName: 'Thảo Vy',
    sellerColor: '#F7E7C8',
    offerCode: 'lavender',
    wantCode: 'cosmos',
    note: 'Có Oải hương thơm dịu, bạn nào dư Hoa sao nhái đổi với mình nha.',
    timeAgo: '28 phút trước',
  },
  {
    id: 'tr-4',
    sellerName: 'Gia Huy',
    sellerColor: '#E5DFF5',
    offerCode: 'blue_rose',
    wantCode: 'hydrangea',
    note: 'Hạt Hoa hồng xanh hiếm, tìm bạn đổi Cẩm tú cầu.',
    timeAgo: '1 giờ trước',
  },
  {
    id: 'tr-5',
    sellerName: 'Lan Phương',
    sellerColor: '#FCE3D9',
    offerCode: 'sakura',
    wantCode: 'marigold',
    note: 'Dư 1 hạt Anh đào mùa xuân, muốn đổi lấy Cúc vạn thọ.',
    timeAgo: '2 giờ trước',
  },
];

function triggerHaptic() {
  if (Platform.OS !== 'web') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }
}

export interface SlotActionState {
  water: boolean;
  fertilizer: boolean;
}

const EMPTY_SLOT_ACTIONS: Record<CareSlot, SlotActionState> = {
  noon: { water: false, fertilizer: false },
  afternoon: { water: false, fertilizer: false },
  evening: { water: false, fertilizer: false },
};

const EMPTY_SLOT_CLAIMED: Record<CareSlot, boolean> = {
  noon: false,
  afternoon: false,
  evening: false,
};

const STARTER_FLOWER_CODE = 'daisy'; // 1 hạt giống khởi đầu: Cúc họa mi

interface PersistedGameState {
  day: number;
  hasPlantedSeed: boolean;
  plantedAt: number | null;
  careBoostPct: number;
  slotActions: Record<CareSlot, SlotActionState>;
  slotClaimed: Record<CareSlot, boolean>;
  waterToday: number;
  fertilizerToday: number;
  currentPlantCode: string;
  seedBag: Record<string, number>;
  harvestedTotal: number;
  careDays: number;
  streakDays: number;
  countedToday: boolean;
  potStyle: PotStyle;
  wallPattern: WallPattern;
  wallColor: WallColor;
  frameStyle: WindowFrameStyle;
  equippedDecor: {
    left: DecorItemCode | null;
    right: DecorItemCode | null;
    top: DecorItemCode | null;
  };
  logs: CareLog[];
  stock: number;
  collection: string[];
  tradeOffers: TradeOffer[];
  pendingGifts: GiftClaim[];
  completedClaims: Record<string, string>;
  onboardingStep: number;
}

export function useGameStore(
  activeSeason: Season = getCurrentSeason(),
  flowerCatalog: DigitalGiftItem[] = DIGITAL_COLLECTION,
  userId?: string
) {
  const storageKey = `mamnho:game_state:v1:${userId || 'guest'}`;
  const hydratedKeyRef = useRef<string | null>(null);
  const [tab, setTab] = useState<NavTab>('garden');
  const [day, setDay] = useState(1);
  const [currentSlot, setCurrentSlot] = useState<CareSlot>(() => getCurrentCareSlot());
  const [slotActions, setSlotActions] = useState<Record<CareSlot, SlotActionState>>(
    EMPTY_SLOT_ACTIONS
  );
  const [slotClaimed, setSlotClaimed] = useState<Record<CareSlot, boolean>>(
    EMPTY_SLOT_CLAIMED
  );
  const [waterToday, setWaterToday] = useState(0);
  const [fertilizerToday, setFertilizerToday] = useState(0);

  // Chậu khởi đầu trống, tặng sẵn 1 hạt giống trong túi để người dùng tự tay bấm Gieo hạt
  const [hasPlantedSeed, setHasPlantedSeed] = useState<boolean>(false);
  const [plantedAt, setPlantedAt] = useState<number | null>(null);
  const [careBoostPct, setCareBoostPct] = useState<number>(0);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [currentPlantCode, setCurrentPlantCode] = useState<string>(STARTER_FLOWER_CODE);
  // Túi hạt giống (khởi đầu có sẵn 1 hạt giống miễn phí)
  const [seedBag, setSeedBag] = useState<Record<string, number>>({
    [STARTER_FLOWER_CODE]: 1,
  });
  const [lastWonSeedCode, setLastWonSeedCode] = useState<string | null>(null);

  const [harvestedTotal, setHarvestedTotal] = useState(0);
  const [careDays, setCareDays] = useState(0);
  const [streakDays, setStreakDays] = useState(0);
  const [countedToday, setCountedToday] = useState(false);

  // Kệ trang trí bệ cửa sổ, kiểu tường, khung cửa & kiểu chậu
  const [potStyle, setPotStyle] = useState<PotStyle>('terracotta');
  const [wallPattern, setWallPattern] = useState<WallPattern>('brick');
  const [wallColor, setWallColor] = useState<WallColor>('terracotta');
  const [frameStyle, setFrameStyle] = useState<WindowFrameStyle>('cream');
  const [equippedDecor, setEquippedDecor] = useState<{
    left: DecorItemCode | null;
    right: DecorItemCode | null;
    top: DecorItemCode | null;
  }>({
    left: 'tea_cup',
    right: null,
    top: null,
  });
  const [decorModal, setDecorModal] = useState(false);

  const [logs, setLogs] = useState<CareLog[]>([]);
  const [stock, setStock] = useState(50);
  const [collection, setCollection] = useState<string[]>([]);
  const [tradeOffers, setTradeOffers] = useState<TradeOffer[]>(INITIAL_TRADES);
  const [pendingGifts, setPendingGifts] = useState<GiftClaim[]>([]);
  const [completedClaims, setCompletedClaims] = useState<Record<string, string>>({});

  const [onboardingStep, setOnboardingStep] = useState(0);
  const [happy, setHappy] = useState(false);
  const [fx, setFx] = useState<ActionFx | null>(null);
  const [giftModal, setGiftModal] = useState<GiftModalState | null>(null);
  const [demoModal, setDemoModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fxTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Dọn timer khi unmount & cập nhật đồng hồ thời gian thực mỗi 15 giây (offline vẫn tự tính qua plantedAt)
  useEffect(() => {
    const tick = setInterval(() => {
      setNowMs(Date.now());
    }, 15000);
    return () => {
      clearInterval(tick);
      if (fxTimerRef.current) clearTimeout(fxTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Tự động nạp tiến trình đã lưu theo tài khoản
  useEffect(() => {
    let cancelled = false;
    hydratedKeyRef.current = null;

    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        if (cancelled) return;
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedGameState>;
          if (typeof parsed.day === 'number') setDay(parsed.day);
          if (typeof parsed.hasPlantedSeed === 'boolean') setHasPlantedSeed(parsed.hasPlantedSeed);
          if (typeof parsed.plantedAt === 'number' || parsed.plantedAt === null) {
            setPlantedAt(parsed.plantedAt ?? null);
          }
          if (typeof parsed.careBoostPct === 'number') setCareBoostPct(parsed.careBoostPct);
          if (parsed.slotActions) setSlotActions(parsed.slotActions);
          if (parsed.slotClaimed) setSlotClaimed(parsed.slotClaimed);
          if (typeof parsed.waterToday === 'number') setWaterToday(parsed.waterToday);
          if (typeof parsed.fertilizerToday === 'number') setFertilizerToday(parsed.fertilizerToday);
          if (typeof parsed.currentPlantCode === 'string') setCurrentPlantCode(parsed.currentPlantCode);
          if (parsed.seedBag) setSeedBag(parsed.seedBag);
          if (typeof parsed.harvestedTotal === 'number') setHarvestedTotal(parsed.harvestedTotal);
          if (typeof parsed.careDays === 'number') setCareDays(parsed.careDays);
          if (typeof parsed.streakDays === 'number') setStreakDays(parsed.streakDays);
          if (typeof parsed.countedToday === 'boolean') setCountedToday(parsed.countedToday);
          if (parsed.potStyle) setPotStyle(parsed.potStyle);
          if (parsed.wallPattern) setWallPattern(parsed.wallPattern);
          if (parsed.wallColor) setWallColor(parsed.wallColor);
          if (parsed.frameStyle) setFrameStyle(parsed.frameStyle);
          if (parsed.equippedDecor) setEquippedDecor(parsed.equippedDecor);
          if (Array.isArray(parsed.logs)) setLogs(parsed.logs);
          if (typeof parsed.stock === 'number') setStock(parsed.stock);
          if (Array.isArray(parsed.collection)) setCollection(parsed.collection);
          if (Array.isArray(parsed.tradeOffers)) setTradeOffers(parsed.tradeOffers);
          if (Array.isArray(parsed.pendingGifts)) setPendingGifts(parsed.pendingGifts);
          if (parsed.completedClaims) setCompletedClaims(parsed.completedClaims);
          if (typeof parsed.onboardingStep === 'number') setOnboardingStep(parsed.onboardingStep);
        }
      } catch {
        // Bỏ qua nếu dữ liệu lưu bị hỏng
      } finally {
        if (!cancelled) {
          hydratedKeyRef.current = storageKey;
        }
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [storageKey]);

  // Tự động lưu tiến trình vào AsyncStorage (debounce 250ms)
  useEffect(() => {
    if (hydratedKeyRef.current !== storageKey) return;
    const timer = setTimeout(() => {
      const payload: PersistedGameState = {
        day,
        hasPlantedSeed,
        plantedAt,
        careBoostPct,
        slotActions,
        slotClaimed,
        waterToday,
        fertilizerToday,
        currentPlantCode,
        seedBag,
        harvestedTotal,
        careDays,
        streakDays,
        countedToday,
        potStyle,
        wallPattern,
        wallColor,
        frameStyle,
        equippedDecor,
        logs,
        stock,
        collection,
        tradeOffers,
        pendingGifts,
        completedClaims,
        onboardingStep,
      };
      AsyncStorage.setItem(storageKey, JSON.stringify(payload)).catch(() => {});
    }, 250);
    return () => clearTimeout(timer);
  }, [
    storageKey,
    day,
    hasPlantedSeed,
    plantedAt,
    careBoostPct,
    slotActions,
    slotClaimed,
    waterToday,
    fertilizerToday,
    currentPlantCode,
    seedBag,
    harvestedTotal,
    careDays,
    streakDays,
    countedToday,
    potStyle,
    wallPattern,
    wallColor,
    frameStyle,
    equippedDecor,
    logs,
    stock,
    collection,
    tradeOffers,
    pendingGifts,
    completedClaims,
    onboardingStep,
  ]);

  const slotDone: Record<CareSlot, boolean> = {
    noon: slotActions.noon.water || slotActions.noon.fertilizer,
    afternoon: slotActions.afternoon.water || slotActions.afternoon.fertilizer,
    evening: slotActions.evening.water || slotActions.evening.fertilizer,
  };

  const completedSlotsCount =
    (slotDone.noon ? 1 : 0) +
    (slotDone.afternoon ? 1 : 0) +
    (slotDone.evening ? 1 : 0);

  const currentSlotClaimed = slotClaimed[currentSlot];
  const currentSlotWaterDone = slotActions[currentSlot].water;
  const currentSlotFertilizerDone = slotActions[currentSlot].fertilizer;
  const hasJournalNotification = !currentSlotClaimed;

  // Tiến độ lớn = Thời gian thực trôi qua (tối đa 60% trong 8 tiếng, tính cả lúc offline) + Chăm sóc (mỗi lượt +10%, tối đa 40%)
  const elapsedMs =
    hasPlantedSeed && plantedAt !== null ? Math.max(0, nowMs - plantedAt) : 0;
  const timeProgressPct = hasPlantedSeed
    ? Math.min(60, (elapsedMs / GROWTH_DURATION_MS) * 60)
    : 0;
  const growthPercent = hasPlantedSeed
    ? Math.min(100, Math.round(timeProgressPct + Math.min(40, careBoostPct)))
    : 0;

  const usedToday = completedSlotsCount;
  const ready = hasPlantedSeed && growthPercent >= 100;
  const stage = hasPlantedSeed ? getStageFromGrowthPercent(growthPercent) : 0;

  const currentPlant =
    flowerCatalog.find((f) => f.code === currentPlantCode) ??
    flowerCatalog[0] ??
    DIGITAL_COLLECTION[0];

  const totalSeedsInBag = Object.values(seedBag).reduce((sum, n) => sum + n, 0);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(message);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  }, []);

  const unlockCurrentPlantIfNeeded = useCallback(
    (plantCode: string) => {
      const flower = flowerCatalog.find((f) => f.code === plantCode);
      if (!flower) return false;
      let newlyUnlocked = false;
      setCollection((prev) => {
        if (prev.includes(flower.name)) return prev;
        newlyUnlocked = true;
        return [...prev, flower.name];
      });
      return newlyUnlocked;
    },
    [flowerCatalog]
  );

  // Tự động mở khóa vào Bộ sưu tập khi cây đạt 100% (kể cả vừa lớn xong lúc offline)
  useEffect(() => {
    if (ready && currentPlantCode) {
      unlockCurrentPlantIfNeeded(currentPlantCode);
    }
  }, [ready, currentPlantCode, unlockCurrentPlantIfNeeded]);

  const claimCurrentSlot = useCallback(() => {
    if (slotClaimed[currentSlot]) return;
    triggerHaptic();
    const slotLabel = CARE_SLOTS.find((s) => s.key === currentSlot)?.label ?? '';
    setSlotClaimed((prev) => ({ ...prev, [currentSlot]: true }));
    showToast(`Đã nhận 1 lượt Tưới & 1 lượt Bón cho cữ ${slotLabel}!`);
  }, [currentSlot, showToast, slotClaimed]);

  const care = useCallback(
    (type: CareType) => {
      if (!hasPlantedSeed) {
        showToast('Chậu đang trống! Hãy bấm Gieo hạt vào chậu trước nhé.');
        return;
      }
      if (!slotClaimed[currentSlot]) {
        const slotLabel =
          CARE_SLOTS.find((s) => s.key === currentSlot)?.label ?? '';
        showToast(`Hãy vào mục Nhật ký nhận lượt cữ ${slotLabel} trước nhé!`);
        return;
      }

      // Trong khung giờ hiện tại: mỗi loại (Tưới nước / Bón phân) chỉ được nhấn 1 lượt
      if (slotActions[currentSlot][type]) {
        const slotLabel =
          CARE_SLOTS.find((s) => s.key === currentSlot)?.label ?? '';
        showToast(
          type === 'water'
            ? `Bạn đã tưới nước cữ ${slotLabel} rồi!`
            : `Bạn đã bón phân cữ ${slotLabel} rồi!`
        );
        return;
      }

      triggerHaptic();
      const nextSlotActions: Record<CareSlot, SlotActionState> = {
        ...slotActions,
        [currentSlot]: {
          ...slotActions[currentSlot],
          [type]: true,
        },
      };

      const nextCount =
        (nextSlotActions.noon.water || nextSlotActions.noon.fertilizer ? 1 : 0) +
        (nextSlotActions.afternoon.water || nextSlotActions.afternoon.fertilizer ? 1 : 0) +
        (nextSlotActions.evening.water || nextSlotActions.evening.fertilizer ? 1 : 0);

      setSlotActions(nextSlotActions);
      const nextBoost = Math.min(40, careBoostPct + 10);
      setCareBoostPct(nextBoost);
      setNowMs(Date.now());
      if (type === 'water') setWaterToday((w) => w + 1);
      else setFertilizerToday((f) => f + 1);

      if (!countedToday) {
        setCountedToday(true);
        setCareDays((c) => c + 1);
        setStreakDays((s) => s + 1);
      }

      const slotLabel = CARE_SLOTS.find((s) => s.key === currentSlot)?.label ?? '';
      setFx(type);
      setHappy(true);

      const projectedPct = Math.min(100, Math.round(timeProgressPct + nextBoost));
      if (projectedPct >= 100 && !ready) {
        unlockCurrentPlantIfNeeded(currentPlantCode);
        showToast('Hoa đã nở 100%! Vào Bộ sưu tập để xem loài hoa mới mở khóa.');
      } else {
        showToast(
          type === 'water'
            ? `Đã tưới nước cữ ${slotLabel} (+10% tiến độ)`
            : `Đã bón phân cữ ${slotLabel} (+10% tiến độ)`
        );
      }

      if (fxTimerRef.current) clearTimeout(fxTimerRef.current);
      fxTimerRef.current = setTimeout(() => {
        setHappy(false);
        setFx(null);
      }, 2000);
    },
    [
      careBoostPct,
      countedToday,
      currentPlantCode,
      currentSlot,
      hasPlantedSeed,
      ready,
      showToast,
      slotActions,
      slotClaimed,
      timeProgressPct,
      unlockCurrentPlantIfNeeded,
    ]
  );

  const nextDay = useCallback(
    (nextPlantCode?: string) => {
      const newLog: CareLog = {
        id: `${Date.now()}-${day}`,
        day,
        cared: countedToday,
        message: countedToday
          ? pickRandom(JOURNAL_OK_MESSAGES)
          : pickRandom(JOURNAL_MISS_MESSAGES),
        createdAt: new Date().toISOString(),
      };
      setLogs((prev) => [...prev, newLog]);
      if (!countedToday) {
        setStreakDays(0);
      }
      setDay((d) => d + 1);
      setSlotActions(EMPTY_SLOT_ACTIONS);
      setSlotClaimed(EMPTY_SLOT_CLAIMED);
      setWaterToday(0);
      setFertilizerToday(0);
      setCountedToday(false);
      setCurrentSlot('noon');
      if (nextPlantCode) {
        setCurrentPlantCode(nextPlantCode);
      }
    },
    [countedToday, day]
  );

  const completeAllSlotsToday = useCallback(() => {
    const now = Date.now();
    setHasPlantedSeed(true);
    setPlantedAt(now - GROWTH_DURATION_MS);
    setCareBoostPct(40);
    setNowMs(now);
    setSlotClaimed({ noon: true, afternoon: true, evening: true });
    setSlotActions({
      noon: { water: true, fertilizer: true },
      afternoon: { water: true, fertilizer: true },
      evening: { water: true, fertilizer: true },
    });
    if (!countedToday) {
      setCountedToday(true);
      setCareDays((c) => c + 1);
      setStreakDays((s) => s + 1);
    }
    setCurrentSlot('evening');
    unlockCurrentPlantIfNeeded(currentPlantCode);
    showToast('Hoa đã nở! Vào Bộ sưu tập để xem loài hoa mới mở khóa.');
  }, [
    countedToday,
    currentPlantCode,
    showToast,
    unlockCurrentPlantIfNeeded,
  ]);

  const simulateDays = useCallback(
    (count: number) => {
      let curDay = day;
      const newLogs: CareLog[] = [];
      for (let step = 0; step < count; step++) {
        newLogs.push({
          id: `${Date.now()}-${curDay}-${step}`,
          day: curDay,
          cared: true,
          message: pickRandom(JOURNAL_OK_MESSAGES),
          createdAt: new Date().toISOString(),
        });
        curDay++;
      }
      setLogs((prev) => [...prev, ...newLogs]);
      setDay(curDay);
      setCareDays((c) => c + count);
      setStreakDays((s) => s + count);
      setHarvestedTotal((h) => h + count);
      const now = Date.now();
      setHasPlantedSeed(true);
      setPlantedAt(now - GROWTH_DURATION_MS);
      setCareBoostPct(40);
      setNowMs(now);
      setSlotClaimed({ noon: true, afternoon: true, evening: true });
      setSlotActions({
        noon: { water: true, fertilizer: true },
        afternoon: { water: true, fertilizer: true },
        evening: { water: true, fertilizer: true },
      });
      setCountedToday(true);
      unlockCurrentPlantIfNeeded(currentPlantCode);
    },
    [currentPlantCode, day, unlockCurrentPlantIfNeeded]
  );

  // Gieo trực tiếp 1 hạt giống đang có trong túi (không cần đủ 3 hạt!)
  const plantSeedFromBag = useCallback(
    (flowerCode: string) => {
      const owned = seedBag[flowerCode] ?? 0;
      if (owned < 1) {
        showToast('Bạn chưa có hạt giống loài hoa này');
        return false;
      }
      const flower = flowerCatalog.find((f) => f.code === flowerCode);
      if (!flower) return false;

      setSeedBag((prev) => {
        const nextCount = (prev[flowerCode] ?? 0) - 1;
        const copy = { ...prev };
        if (nextCount <= 0) delete copy[flowerCode];
        else copy[flowerCode] = nextCount;
        return copy;
      });
      const now = Date.now();
      setHasPlantedSeed(true);
      setPlantedAt(now);
      setCareBoostPct(0);
      setNowMs(now);
      setCurrentPlantCode(flowerCode);
      setSlotActions(EMPTY_SLOT_ACTIONS);
      setSlotClaimed(EMPTY_SLOT_CLAIMED);
      setWaterToday(0);
      setFertilizerToday(0);
      setTab('garden');
      setFx('plant');
      setHappy(true);
      if (fxTimerRef.current) clearTimeout(fxTimerRef.current);
      fxTimerRef.current = setTimeout(() => {
        setHappy(false);
        setFx(null);
      }, 1600);
      showToast('Đã gieo hạt giống vào chậu! Chăm nở hoa để biết loài gì nhé.');
      return true;
    },
    [seedBag, showToast]
  );

  const plantFirstAvailableSeed = useCallback(() => {
    const firstCode = Object.keys(seedBag).find((k) => (seedBag[k] ?? 0) > 0);
    if (!firstCode) {
      showToast('Túi hạt đang trống! Qua mục Trao đổi để kiếm thêm hạt nhé.');
      return false;
    }
    return plantSeedFromBag(firstCode);
  }, [plantSeedFromBag, seedBag, showToast]);

  const pickRandomSeed = useCallback(() => {
    const seasonInfo = SEASONS.find((s) => s.key === activeSeason);
    let pool = flowerCatalog.length > 0 ? flowerCatalog : DIGITAL_COLLECTION;

    if (seasonInfo && Math.random() < 0.45) {
      const seasonalPool = pool.filter((f) =>
        seasonInfo.featuredCodes.includes(f.code)
      );
      if (seasonalPool.length > 0) pool = seasonalPool;
    } else if (currentSlot === 'evening' && Math.random() < 0.25) {
      const nightFlower = pool.find((f) => f.code === 'moonflower');
      if (nightFlower) pool = [nightFlower];
    } else if (waterToday > fertilizerToday) {
      const waterLovers = pool.filter((f) =>
        ['lotus', 'hydrangea', 'forget_me_not', 'blue_rose', 'daisy'].includes(f.code)
      );
      if (waterLovers.length > 0 && Math.random() < 0.55) pool = waterLovers;
    } else if (fertilizerToday > waterToday) {
      const sunLovers = pool.filter((f) =>
        ['sunflower', 'marigold', 'peony', 'tulip', 'portulaca'].includes(f.code)
      );
      if (sunLovers.length > 0 && Math.random() < 0.55) pool = sunLovers;
    }

    return pickRandom(pool);
  }, [activeSeason, currentSlot, fertilizerToday, flowerCatalog, waterToday]);

  const rollGift = useCallback((): GiftResult => {
    const nextHarvestCount = harvestedTotal + 1;
    setHarvestedTotal(nextHarvestCount);

    // Đảm bảo loài hoa vừa nở đã mở khóa trong Bộ sưu tập
    unlockCurrentPlantIfNeeded(currentPlantCode);

    // Mốc quà thật khi đã thu hoạch từ 20 bông trở lên
    const eligibleReal = nextHarvestCount >= 20 && stock > 0;
    const r = Math.random();
    if (eligibleReal && r >= 0.6) {
      const realTier =
        r < 0.9
          ? { code: 'seeds', emoji: '🌿', name: 'Gói hạt giống rau thơm' }
          : r < 0.99
          ? { code: 'mini_pot', emoji: '🪴', name: 'Chậu cây mini' }
          : { code: 'bouquet', emoji: '💐', name: 'Bó hoa hoặc voucher cà phê' };

      const bonusSeed = pickRandomSeed();
      setLastWonSeedCode(bonusSeed.code);
      setSeedBag((prev) => ({
        ...prev,
        [bonusSeed.code]: (prev[bonusSeed.code] ?? 0) + 1,
      }));

      const claimId = `${Date.now()}-${Math.random()}`;
      setStock((s) => Math.max(0, s - 1));
      setPendingGifts((prev) => [
        ...prev,
        {
          id: claimId,
          giftEmoji: realTier.emoji,
          giftName: realTier.name,
          status: 'pending_info',
          createdAt: new Date().toISOString(),
        },
      ]);

      return {
        isReal: true,
        code: realTier.code,
        emoji: realTier.emoji,
        name: realTier.name,
        note: 'Tặng kèm 1 hạt giống bí ẩn để trồng lượt tiếp theo!',
        claimId,
      };
    }

    // Quà thu hoạch: nhận 1 hạt giống bí ẩn ngẫu nhiên để gieo trồng!
    const wonSeed = pickRandomSeed();
    setLastWonSeedCode(wonSeed.code);
    setSeedBag((prev) => ({
      ...prev,
      [wonSeed.code]: (prev[wonSeed.code] ?? 0) + 1,
    }));

    return {
      isReal: false,
      code: wonSeed.code,
      emoji: '🌰',
      name: '1 Hạt giống bí ẩn',
      note: 'Gieo hạt này và chăm nở hoa để khám phá tên loài hoa trong Bộ sưu tập!',
    };
  }, [
    currentPlantCode,
    harvestedTotal,
    pickRandomSeed,
    stock,
    unlockCurrentPlantIfNeeded,
  ]);

  const openHarvestModal = useCallback(() => {
    setGiftModal({ shaking: false, result: null });
  }, []);

  const triggerOpenGiftBox = useCallback(() => {
    setGiftModal({ shaking: true, result: null });
    setTimeout(() => {
      const result = rollGift();
      setGiftModal({ shaking: false, result });
    }, 1000);
  }, [rollGift]);

  const replant = useCallback(() => {
    setLastWonSeedCode(null);
    setHasPlantedSeed(false);
    setPlantedAt(null);
    setCareBoostPct(0);
    nextDay();
    setGiftModal(null);
    setTab('garden');
  }, [nextDay]);

  const goToGiftsAfterHarvest = useCallback(() => {
    replant();
    setTab('gifts');
  }, [replant]);

  const submitGiftClaim = useCallback((claimId: string, fullName: string) => {
    setCompletedClaims((prev) => ({ ...prev, [claimId]: fullName }));
  }, []);

  const acceptTradeOffer = useCallback(
    (offerId: string) => {
      const target = tradeOffers.find((t) => t.id === offerId);
      if (!target || target.completed || target.isMine) return false;

      const ownedWant = seedBag[target.wantCode] ?? 0;
      if (ownedWant < 1) {
        const wantFlower = flowerCatalog.find((f) => f.code === target.wantCode);
        showToast(
          `Bạn cần có 1 hạt ${wantFlower?.name ?? 'tương ứng'} trong túi để đổi.`
        );
        return false;
      }

      triggerHaptic();
      setSeedBag((prev) => {
        const copy = { ...prev };
        const remain = (copy[target.wantCode] ?? 0) - 1;
        if (remain <= 0) delete copy[target.wantCode];
        else copy[target.wantCode] = remain;
        copy[target.offerCode] = (copy[target.offerCode] ?? 0) + 1;
        return copy;
      });
      setTradeOffers((prev) =>
        prev.map((t) => (t.id === offerId ? { ...t, completed: true } : t))
      );
      showToast('Trao đổi thành công! Đã nhận +1 hạt giống mới vào túi.');
      return true;
    },
    [flowerCatalog, seedBag, showToast, tradeOffers]
  );

  const createTradeOffer = useCallback(
    (offerCode: string, wantCode: string, note: string, sellerName: string) => {
      if (!offerCode || !wantCode || offerCode === wantCode) {
        showToast('Hãy chọn 2 loại hạt khác nhau để trao đổi.');
        return false;
      }
      const owned = seedBag[offerCode] ?? 0;
      if (owned < 1) {
        showToast('Bạn không đủ hạt giống này trong túi.');
        return false;
      }

      triggerHaptic();
      setSeedBag((prev) => {
        const copy = { ...prev };
        const remain = (copy[offerCode] ?? 0) - 1;
        if (remain <= 0) delete copy[offerCode];
        else copy[offerCode] = remain;
        return copy;
      });

      const newOffer: TradeOffer = {
        id: `mine-${Date.now()}`,
        sellerName: sellerName || 'Bạn',
        sellerColor: '#D2ECD9',
        offerCode,
        wantCode,
        note: note.trim() || 'Mình muốn trao đổi hạt giống này với mọi người!',
        timeAgo: 'Vừa xong',
        isMine: true,
      };
      setTradeOffers((prev) => [newOffer, ...prev]);
      showToast('Đã đăng kèo trao đổi lên chợ cộng đồng!');
      return true;
    },
    [seedBag, showToast]
  );

  const cancelTradeOffer = useCallback(
    (offerId: string) => {
      const target = tradeOffers.find((t) => t.id === offerId && t.isMine);
      if (!target) return;
      setTradeOffers((prev) => prev.filter((t) => t.id !== offerId));
      setSeedBag((prev) => ({
        ...prev,
        [target.offerCode]: (prev[target.offerCode] ?? 0) + 1,
      }));
      showToast('Đã hủy kèo và hoàn lại +1 hạt giống về túi.');
    },
    [showToast, tradeOffers]
  );

  const addDemoRandomSeed = useCallback(() => {
    const picked = pickRandom(
      flowerCatalog.length > 0 ? flowerCatalog : DIGITAL_COLLECTION
    );
    setSeedBag((prev) => ({
      ...prev,
      [picked.code]: (prev[picked.code] ?? 0) + 1,
    }));
    showToast('+1 Hạt giống bí ẩn · qua Sưu tầm để gieo ngay!');
  }, [showToast]);

  const toggleDecorItem = useCallback(
    (code: DecorItemCode) => {
      const item = DECOR_ITEMS.find((d) => d.code === code);
      if (!item) return;
      if (streakDays < item.unlockStreakDays) {
        showToast(
          `Cần đạt chuỗi ${item.unlockStreakDays} ngày để mở khóa ${item.name}!`
        );
        return;
      }
      triggerHaptic();
      setEquippedDecor((prev) => ({
        ...prev,
        [item.slot]: prev[item.slot] === code ? null : code,
      }));
    },
    [showToast, streakDays]
  );

  const resetAll = useCallback(() => {
    setTab('garden');
    setDay(1);
    setCurrentSlot(getCurrentCareSlot());
    setSlotActions(EMPTY_SLOT_ACTIONS);
    setSlotClaimed(EMPTY_SLOT_CLAIMED);
    setWaterToday(0);
    setFertilizerToday(0);
    setHasPlantedSeed(false);
    setPlantedAt(null);
    setCareBoostPct(0);
    setCurrentPlantCode(STARTER_FLOWER_CODE);
    setSeedBag({ [STARTER_FLOWER_CODE]: 1 });
    setLastWonSeedCode(null);
    setHarvestedTotal(0);
    setCareDays(0);
    setStreakDays(0);
    setPotStyle('terracotta');
    setWallPattern('brick');
    setWallColor('terracotta');
    setFrameStyle('cream');
    setEquippedDecor({ left: 'tea_cup', right: null, top: null });
    setDecorModal(false);
    setCountedToday(false);
    setLogs([]);
    setStock(50);
    setCollection([]);
    setTradeOffers(INITIAL_TRADES);
    setPendingGifts([]);
    setCompletedClaims({});
    setGiftModal(null);
    setOnboardingStep(0);
    setDemoModal(false);
    AsyncStorage.removeItem(storageKey).catch(() => {});
  }, [storageKey]);

  const hasUnreadGifts = pendingGifts.some((g) => !completedClaims[g.id]);

  return {
    state: {
      tab,
      day,
      currentSlot,
      slotDone,
      slotActions,
      slotClaimed,
      currentSlotClaimed,
      currentSlotWaterDone,
      currentSlotFertilizerDone,
      hasJournalNotification,
      completedSlotsCount,
      usedToday,
      hasPlantedSeed,
      growthPercent,
      currentPlant,
      seedBag,
      totalSeedsInBag,
      harvestedTotal,
      countedToday,
      careDays,
      streakDays,
      potStyle,
      wallPattern,
      wallColor,
      frameStyle,
      equippedDecor,
      decorModal,
      logs,
      stock,
      collection,
      tradeOffers,
      pendingGifts,
      completedClaims,
      onboardingStep,
      happy,
      fx,
      giftModal,
      demoModal,
      toastMessage,
      hasUnreadGifts,
      ready,
      stage,
    },
    actions: {
      setTab,
      setCurrentSlot,
      setOnboardingStep,
      setDemoModal,
      setDecorModal,
      setPotStyle,
      setWallPattern,
      setWallColor,
      setFrameStyle,
      toggleDecorItem,
      claimCurrentSlot,
      care,
      nextDay,
      completeAllSlotsToday,
      simulateDays,
      plantSeedFromBag,
      plantFirstAvailableSeed,
      addDemoRandomSeed,
      openHarvestModal,
      triggerOpenGiftBox,
      replant,
      goToGiftsAfterHarvest,
      submitGiftClaim,
      acceptTradeOffer,
      createTradeOffer,
      cancelTradeOffer,
      resetAll,
    },
  };
}
