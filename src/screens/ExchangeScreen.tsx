import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { FlowerBadgeSvg } from '../components/collection/FlowerBadgeSvg';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { DigitalGiftItem } from '../constants/game';
import { TradeOffer } from '../hooks/useGameStore';
import { radii, useTheme } from '../theme/tokens';

interface ExchangeScreenProps {
  userName: string;
  flowers: DigitalGiftItem[];
  unlockedNames: string[];
  seedBag: Record<string, number>;
  totalSeedsInBag: number;
  tradeOffers: TradeOffer[];
  onAcceptTrade: (offerId: string) => boolean;
  onCreateTrade: (
    offerCode: string,
    wantCode: string,
    note: string,
    sellerName: string
  ) => boolean;
  onCancelTrade: (offerId: string) => void;
}

type ExchangeSubTab = 'market' | 'create';
type MarketFilter = 'all' | 'match';

export function ExchangeScreen({
  userName,
  flowers,
  unlockedNames,
  seedBag,
  totalSeedsInBag,
  tradeOffers,
  onAcceptTrade,
  onCreateTrade,
  onCancelTrade,
}: ExchangeScreenProps) {
  const { colors } = useTheme();
  const [subTab, setSubTab] = useState<ExchangeSubTab>('market');
  const [filter, setFilter] = useState<MarketFilter>('all');

  const ownedFlowers = useMemo(
    () => flowers.filter((f) => (seedBag[f.code] ?? 0) > 0),
    [flowers, seedBag]
  );

  const [selectedOfferCode, setSelectedOfferCode] = useState<string>('');
  const [selectedWantCode, setSelectedWantCode] = useState<string>(
    flowers[0]?.code ?? ''
  );
  const [tradeNote, setTradeNote] = useState('');

  const effectiveOfferCode =
    selectedOfferCode && (seedBag[selectedOfferCode] ?? 0) > 0
      ? selectedOfferCode
      : ownedFlowers[0]?.code ?? '';

  const flowerByCode = useMemo(() => {
    const map: Record<string, DigitalGiftItem> = {};
    flowers.forEach((f) => {
      map[f.code] = f;
    });
    return map;
  }, [flowers]);

  const visibleOffers = useMemo(() => {
    if (filter === 'all') return tradeOffers;
    return tradeOffers.filter(
      (t) => !t.completed && !t.isMine && (seedBag[t.wantCode] ?? 0) > 0
    );
  }, [filter, seedBag, tradeOffers]);

  const handlePublishTrade = () => {
    const ok = onCreateTrade(
      effectiveOfferCode,
      selectedWantCode,
      tradeNote,
      userName
    );
    if (ok) {
      setTradeNote('');
      setSubTab('market');
    }
  };

  return (
    <View>
      {/* Header */}
      <View style={styles.topHeader}>
        <Text style={[styles.heading, { color: colors.ink }]}>
          Chợ trao đổi hạt
        </Text>
        <Text style={[styles.subHeading, { color: colors.muted }]}>
          Túi của bạn: {totalSeedsInBag} hạt giống · Giao lưu cùng người chơi khác
        </Text>
      </View>

      {/* 2 Sub Tabs */}
      <View style={styles.subTabRow}>
        <Pressable
          onPress={() => setSubTab('market')}
          style={[
            styles.subTabBtn,
            {
              backgroundColor: subTab === 'market' ? colors.rose : colors.surface,
              borderColor: subTab === 'market' ? colors.roseStrong : colors.line,
            },
          ]}
        >
          <Text
            style={[
              styles.subTabText,
              { color: subTab === 'market' ? colors.ink : colors.muted },
            ]}
          >
            Chợ cộng đồng ({tradeOffers.filter((t) => !t.completed).length})
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setSubTab('create')}
          style={[
            styles.subTabBtn,
            {
              backgroundColor: subTab === 'create' ? colors.rose : colors.surface,
              borderColor: subTab === 'create' ? colors.roseStrong : colors.line,
            },
          ]}
        >
          <Text
            style={[
              styles.subTabText,
              { color: subTab === 'create' ? colors.ink : colors.muted },
            ]}
          >
            + Đăng kèo đổi
          </Text>
        </Pressable>
      </View>

      {/* SUB-TAB 1: COMMUNITY MARKET */}
      {subTab === 'market' && (
        <View>
          <View style={styles.filterRow}>
            {(
              [
                ['all', 'Tất cả kèo'],
                ['match', 'Đổi được ngay'],
              ] as [MarketFilter, string][]
            ).map(([key, label]) => {
              const active = filter === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => setFilter(key)}
                  style={[
                    styles.filterPill,
                    {
                      backgroundColor: active ? colors.rose : colors.surface,
                      borderColor: active ? colors.roseStrong : colors.line,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      { color: active ? colors.ink : colors.muted },
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {visibleOffers.length === 0 ? (
            <Card>
              <Text style={[styles.emptyTitle, { color: colors.ink }]}>
                Chưa có kèo phù hợp
              </Text>
              <Text style={[styles.emptySub, { color: colors.muted }]}>
                Hãy thu hoạch thêm hạt giống hoặc chuyển sang "Tất cả kèo" để xem thêm nhé.
              </Text>
            </Card>
          ) : (
            visibleOffers.map((offer) => {
              const giveFlower = flowerByCode[offer.offerCode] ?? flowers[0];
              const wantFlower = flowerByCode[offer.wantCode] ?? flowers[0];
              if (!giveFlower || !wantFlower) return null;

              const giveUnlocked = unlockedNames.includes(giveFlower.name);
              const wantUnlocked = unlockedNames.includes(wantFlower.name);
              const canSwap =
                !offer.completed &&
                !offer.isMine &&
                (seedBag[offer.wantCode] ?? 0) > 0;

              return (
                <Card key={offer.id} style={[styles.tradeCard, { borderColor: colors.line }]}>
                  {/* Seller Header */}
                  <View style={styles.sellerRow}>
                    <View
                      style={[
                        styles.avatarCircle,
                        { backgroundColor: offer.sellerColor },
                      ]}
                    >
                      <Text style={[styles.avatarLetter, { color: colors.ink }]}>
                        {offer.sellerName.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View style={styles.sellerInfo}>
                      <Text style={[styles.sellerName, { color: colors.ink }]}>
                        {offer.sellerName}
                      </Text>
                      <Text style={[styles.sellerTime, { color: colors.muted }]}>
                        {offer.timeAgo}
                      </Text>
                    </View>
                    {offer.isMine && <Badge label="Của bạn" tone="sage" />}
                    {offer.completed && <Badge label="Đã đổi ✓" tone="sage" />}
                  </View>

                  {/* Visual Seed Swap Strip */}
                  <View style={[styles.swapStrip, { backgroundColor: colors.bg, borderColor: colors.line }]}>
                    <View style={styles.swapSide}>
                      <Text style={[styles.swapTag, { color: colors.sageStrong }]}>
                        {offer.isMine ? 'Bạn đưa' : 'Bạn nhận'}
                      </Text>
                      <FlowerBadgeSvg
                        flower={giveFlower}
                        unlocked={giveUnlocked}
                        size={46}
                      />
                      <Text
                        numberOfLines={1}
                        style={[styles.swapName, { color: colors.ink }]}
                      >
                        {giveFlower.name}
                      </Text>
                    </View>

                    <View style={[styles.swapArrowCircle, { backgroundColor: colors.rose }]}>
                      <Text style={[styles.swapArrow, { color: colors.sageStrong }]}>
                        ⇄
                      </Text>
                    </View>

                    <View style={styles.swapSide}>
                      <Text style={[styles.swapTag, { color: colors.muted }]}>
                        {offer.isMine ? 'Bạn muốn' : 'Bạn đưa'}
                      </Text>
                      <FlowerBadgeSvg
                        flower={wantFlower}
                        unlocked={wantUnlocked}
                        size={46}
                      />
                      <Text
                        numberOfLines={1}
                        style={[styles.swapName, { color: colors.ink }]}
                      >
                        {wantFlower.name}
                      </Text>
                    </View>
                  </View>

                  <Text style={[styles.tradeNote, { color: colors.muted }]}>
                    "{offer.note}"
                  </Text>

                  {/* Action Button */}
                  {offer.isMine ? (
                    <Button
                      label="Hủy kèo (hoàn lại 1 hạt)"
                      variant="secondary"
                      onPress={() => onCancelTrade(offer.id)}
                      style={styles.compactBtn}
                    />
                  ) : offer.completed ? null : (
                    <Button
                      label={
                        canSwap
                          ? 'Đổi hạt ngay'
                          : `Cần 1 hạt ${wantFlower.name} để đổi`
                      }
                      disabled={!canSwap}
                      onPress={() => onAcceptTrade(offer.id)}
                      style={styles.compactBtn}
                      textStyle={canSwap ? { color: '#FFFFFF' } : undefined}
                    />
                  )}
                </Card>
              );
            })
          )}
        </View>
      )}

      {/* SUB-TAB 2: CREATE OWN TRADE OFFER */}
      {subTab === 'create' && (
        <View>
          {ownedFlowers.length === 0 ? (
            <Card>
              <Text style={[styles.emptyTitle, { color: colors.ink }]}>
                Túi hạt giống đang trống
              </Text>
              <Text style={[styles.emptySub, { color: colors.muted }]}>
                Chăm cây nở hoa và thu hoạch để nhận hạt giống mới, sau đó quay lại đây đăng kèo trao đổi với mọi người nhé!
              </Text>
            </Card>
          ) : (
            <Card style={[styles.tradeCard, { borderColor: colors.line }]}>
              <Text style={[styles.formLabel, { color: colors.ink }]}>
                1. Chọn hạt bạn muốn đem đổi
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.pickerRow}
              >
                {ownedFlowers.map((f) => {
                  const active = effectiveOfferCode === f.code;
                  return (
                    <Pressable
                      key={f.code}
                      onPress={() => setSelectedOfferCode(f.code)}
                      style={[
                        styles.pickerCard,
                        {
                          backgroundColor: active ? colors.rose : colors.bg,
                          borderColor: active ? colors.roseStrong : colors.line,
                        },
                      ]}
                    >
                      <FlowerBadgeSvg
                        flower={f}
                        unlocked={unlockedNames.includes(f.name)}
                        size={40}
                      />
                      <Text
                        numberOfLines={1}
                        style={[styles.pickerName, { color: colors.ink }]}
                      >
                        {f.name}
                      </Text>
                      <Text style={[styles.pickerQty, { color: colors.sageStrong }]}>
                        x{seedBag[f.code] ?? 0}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <Text style={[styles.formLabel, { color: colors.ink }]}>
                2. Chọn loài hoa bạn muốn nhận
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.pickerRow}
              >
                {flowers.map((f) => {
                  const active = selectedWantCode === f.code;
                  return (
                    <Pressable
                      key={f.code}
                      onPress={() => setSelectedWantCode(f.code)}
                      style={[
                        styles.pickerCard,
                        {
                          backgroundColor: active ? colors.rose : colors.bg,
                          borderColor: active ? colors.roseStrong : colors.line,
                        },
                      ]}
                    >
                      <FlowerBadgeSvg
                        flower={f}
                        unlocked={unlockedNames.includes(f.name)}
                        size={40}
                      />
                      <Text
                        numberOfLines={1}
                        style={[styles.pickerName, { color: colors.ink }]}
                      >
                        {f.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <Text style={[styles.formLabel, { color: colors.ink }]}>
                3. Lời nhắn ngắn (tuỳ chọn)
              </Text>
              <TextInput
                value={tradeNote}
                onChangeText={setTradeNote}
                placeholder="VD: Dư hạt này, bạn nào có đổi giúp mình nha!"
                placeholderTextColor={colors.muted}
                style={[
                  styles.input,
                  {
                    borderColor: colors.line,
                    backgroundColor: colors.bg,
                    color: colors.ink,
                  },
                ]}
              />

              <Button
                label="Đăng kèo trao đổi"
                onPress={handlePublishTrade}
                textStyle={{ color: '#FFFFFF' }}
              />
            </Card>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  topHeader: {
    paddingRight: 52,
    marginTop: 6,
    marginBottom: 14,
  },
  heading: {
    fontSize: 23,
    fontWeight: '700',
  },
  subHeading: {
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 3,
  },
  subTabRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  subTabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radii.md,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  subTabText: {
    fontSize: 13,
    fontWeight: '700',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.pill,
    borderWidth: 1.4,
  },
  filterText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  tradeCard: {
    borderWidth: 1.2,
    marginBottom: 12,
  },
  sellerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  avatarCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: {
    fontSize: 15,
    fontWeight: '700',
  },
  sellerInfo: {
    flex: 1,
  },
  sellerName: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  sellerTime: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  swapStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 18,
    borderWidth: 1.2,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 9,
  },
  swapSide: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  swapTag: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  swapName: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  swapArrowCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 6,
  },
  swapArrow: {
    fontSize: 17,
    fontWeight: '700',
  },
  tradeNote: {
    fontSize: 12.5,
    lineHeight: 18,
    marginBottom: 4,
  },
  compactBtn: {
    minHeight: 44,
    marginTop: 6,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  emptySub: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  formLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    marginTop: 8,
    marginBottom: 8,
  },
  pickerRow: {
    gap: 8,
    paddingBottom: 6,
  },
  pickerCard: {
    width: 88,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingVertical: 8,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 3,
  },
  pickerName: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  pickerQty: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1.5,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    marginBottom: 6,
  },
});
