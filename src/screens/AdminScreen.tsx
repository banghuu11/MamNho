import React, { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { FlowerBadgeSvg } from '../components/collection/FlowerBadgeSvg';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { FlowerRarity, FlowerShape, RARITY_LABELS } from '../constants/game';
import { AdminPermissions, AuthUser } from '../hooks/useAuthStore';
import { ManagedFlower, ManagedItem } from '../hooks/useCatalogStore';
import { radii, useTheme } from '../theme/tokens';

interface AdminScreenProps {
  user: AuthUser;
  flowers: ManagedFlower[];
  items: ManagedItem[];
  onToggleFlower: (code: string) => void;
  onAddFlower: (input: {
    name: string;
    rarity: FlowerRarity;
    shape: FlowerShape;
    petalColor: string;
    description: string;
  }) => boolean;
  onToggleItem: (code: string) => void;
  onAdjustItemStock: (code: string, delta: number) => void;
  onAddItem: (input: {
    name: string;
    category: 'real_gift' | 'care_item';
    stock: number;
  }) => boolean;
  onTogglePermission: (key: keyof AdminPermissions) => void;
  onActivateAllPermissions: () => void;
  onLogout: () => void;
}

type AdminTab = 'flowers' | 'items' | 'permissions';

const SHAPE_OPTIONS: { key: FlowerShape; label: string }[] = [
  { key: 'daisy', label: 'Cúc' },
  { key: 'tulip', label: 'Tulip' },
  { key: 'rose', label: 'Hồng' },
  { key: 'lotus', label: 'Sen' },
  { key: 'sunflower', label: 'Hướng dương' },
  { key: 'lavender', label: 'Oải hương' },
  { key: 'hydrangea', label: 'Tú cầu' },
  { key: 'orchid', label: 'Lan' },
];

const COLOR_PRESETS = [
  '#FFFFFF',
  '#FFD147',
  '#FF8FAB',
  '#68BBE3',
  '#B39DDB',
  '#E85D75',
];

const PERMISSION_META: {
  key: keyof AdminPermissions;
  title: string;
  desc: string;
}[] = [
  {
    key: 'manageFlowers',
    title: 'Quản lý loài hoa',
    desc: 'Thêm loài hoa mới và bật/tắt trạng thái hiển thị hoa.',
  },
  {
    key: 'manageItems',
    title: 'Quản lý vật phẩm & kho quà',
    desc: 'Thêm vật phẩm, chỉnh số lượng tồn kho và bật/tắt vật phẩm.',
  },
  {
    key: 'manageClaims',
    title: 'Duyệt đơn nhận quà thật',
    desc: 'Xem và xử lý các yêu cầu giao quà thật của người chơi.',
  },
  {
    key: 'useDemoTools',
    title: 'Công cụ Demo (Tua ngày / Mùa / Thời tiết)',
    desc: 'Cho phép mở bảng điều khiển test nhanh ở góc trên phải.',
  },
];

export function AdminScreen({
  user,
  flowers,
  items,
  onToggleFlower,
  onAddFlower,
  onToggleItem,
  onAdjustItemStock,
  onAddItem,
  onTogglePermission,
  onActivateAllPermissions,
  onLogout,
}: AdminScreenProps) {
  const { colors } = useTheme();
  const [subTab, setSubTab] = useState<AdminTab>('flowers');

  // Add flower form
  const [flowerName, setFlowerName] = useState('');
  const [flowerRarity, setFlowerRarity] = useState<FlowerRarity>('rare');
  const [flowerShape, setFlowerShape] = useState<FlowerShape>('tulip');
  const [flowerColor, setFlowerColor] = useState('#FF8FAB');

  // Add item form
  const [itemName, setItemName] = useState('');
  const [itemCategory, setItemCategory] = useState<'real_gift' | 'care_item'>('real_gift');
  const [itemStock, setItemStock] = useState('10');

  const handleCreateFlower = () => {
    const ok = onAddFlower({
      name: flowerName,
      rarity: flowerRarity,
      shape: flowerShape,
      petalColor: flowerColor,
      description: '',
    });
    if (ok) setFlowerName('');
  };

  const handleCreateItem = () => {
    const ok = onAddItem({
      name: itemName,
      category: itemCategory,
      stock: parseInt(itemStock, 10) || 1,
    });
    if (ok) {
      setItemName('');
      setItemStock('10');
    }
  };

  return (
    <View>
      {/* Header */}
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.heading, { color: colors.ink }]}>
            Quản trị hệ thống
          </Text>
          <Text style={[styles.subText, { color: colors.muted }]}>
            {user.displayName} · {user.email}
          </Text>
        </View>
        <Badge label="ADMIN" tone="sage" />
      </View>

      {/* Sub Tabs */}
      <View style={styles.tabRow}>
        {(
          [
            ['flowers', `Hoa (${flowers.length})`],
            ['items', `Vật phẩm (${items.length})`],
            ['permissions', 'Quyền Admin'],
          ] as [AdminTab, string][]
        ).map(([key, label]) => {
          const active = subTab === key;
          return (
            <Pressable
              key={key}
              onPress={() => setSubTab(key)}
              style={[
                styles.tabBtn,
                {
                  backgroundColor: active ? colors.rose : colors.surface,
                  borderColor: active ? colors.roseStrong : colors.line,
                },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: active ? colors.ink : colors.muted },
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* TAB 1: QUẢN LÝ HOA */}
      {subTab === 'flowers' && (
        <View>
          {!user.permissions.manageFlowers ? (
            <Card>
              <Text style={[styles.cardTitle, { color: colors.ink }]}>
                Chưa bật quyền Quản lý hoa
              </Text>
              <Text style={[styles.mutedText, { color: colors.muted }]}>
                Vào mục "Quyền Admin" để kích hoạt quyền quản lý hoa.
              </Text>
            </Card>
          ) : (
            <>
              <Card>
                <Text style={[styles.cardTitle, { color: colors.ink }]}>
                  Thêm loài hoa mới
                </Text>
                <TextInput
                  value={flowerName}
                  onChangeText={setFlowerName}
                  placeholder="Tên loài hoa (VD: Hoa sen tuyết)"
                  placeholderTextColor={colors.muted}
                  style={[
                    styles.input,
                    { borderColor: colors.line, backgroundColor: colors.bg, color: colors.ink },
                  ]}
                />

                <Text style={[styles.miniLabel, { color: colors.muted }]}>
                  Độ hiếm
                </Text>
                <View style={styles.chipRow}>
                  {(['common', 'rare', 'epic'] as FlowerRarity[]).map((r) => (
                    <Pressable
                      key={r}
                      onPress={() => setFlowerRarity(r)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: flowerRarity === r ? colors.rose : colors.bg,
                          borderColor: flowerRarity === r ? colors.roseStrong : colors.line,
                        },
                      ]}
                    >
                      <Text style={[styles.chipText, { color: colors.ink }]}>
                        {RARITY_LABELS[r]}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={[styles.miniLabel, { color: colors.muted }]}>
                  Dáng hoa
                </Text>
                <View style={styles.chipRow}>
                  {SHAPE_OPTIONS.map((s) => (
                    <Pressable
                      key={s.key}
                      onPress={() => setFlowerShape(s.key)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: flowerShape === s.key ? colors.rose : colors.bg,
                          borderColor: flowerShape === s.key ? colors.roseStrong : colors.line,
                        },
                      ]}
                    >
                      <Text style={[styles.chipText, { color: colors.ink }]}>
                        {s.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={[styles.miniLabel, { color: colors.muted }]}>
                  Màu cánh hoa
                </Text>
                <View style={styles.colorRow}>
                  {COLOR_PRESETS.map((hex) => (
                    <Pressable
                      key={hex}
                      onPress={() => setFlowerColor(hex)}
                      style={[
                        styles.colorDot,
                        {
                          backgroundColor: hex,
                          borderColor:
                            flowerColor === hex ? colors.roseStrong : colors.line,
                          borderWidth: flowerColor === hex ? 3 : 1.5,
                        },
                      ]}
                    />
                  ))}
                </View>

                <Button
                  label="Thêm loài hoa"
                  onPress={handleCreateFlower}
                  textStyle={{ color: '#FFFFFF' }}
                />
              </Card>

              {flowers.map((f) => (
                <Card key={f.code} style={styles.listRowCard}>
                  <View style={styles.itemRow}>
                    <FlowerBadgeSvg flower={f} unlocked={f.active} size={40} />
                    <View style={styles.itemInfo}>
                      <Text style={[styles.itemName, { color: colors.ink }]}>
                        {f.name}
                      </Text>
                      <Text style={[styles.itemMeta, { color: colors.muted }]}>
                        {RARITY_LABELS[f.rarity]} · {f.active ? 'Đang bật' : 'Đang ẩn'}
                      </Text>
                    </View>
                    <Switch
                      value={f.active}
                      onValueChange={() => onToggleFlower(f.code)}
                      trackColor={{ false: colors.line, true: colors.roseStrong }}
                    />
                  </View>
                </Card>
              ))}
            </>
          )}
        </View>
      )}

      {/* TAB 2: QUẢN LÝ VẬT PHẨM */}
      {subTab === 'items' && (
        <View>
          {!user.permissions.manageItems ? (
            <Card>
              <Text style={[styles.cardTitle, { color: colors.ink }]}>
                Chưa bật quyền Quản lý vật phẩm
              </Text>
              <Text style={[styles.mutedText, { color: colors.muted }]}>
                Vào mục "Quyền Admin" để kích hoạt quyền quản lý vật phẩm & kho quà.
              </Text>
            </Card>
          ) : (
            <>
              <Card>
                <Text style={[styles.cardTitle, { color: colors.ink }]}>
                  Thêm vật phẩm / quà mới
                </Text>
                <TextInput
                  value={itemName}
                  onChangeText={setItemName}
                  placeholder="Tên vật phẩm (VD: Chậu gốm thủ công)"
                  placeholderTextColor={colors.muted}
                  style={[
                    styles.input,
                    { borderColor: colors.line, backgroundColor: colors.bg, color: colors.ink },
                  ]}
                />
                <View style={styles.chipRow}>
                  <Pressable
                    onPress={() => setItemCategory('real_gift')}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: itemCategory === 'real_gift' ? colors.rose : colors.bg,
                        borderColor: itemCategory === 'real_gift' ? colors.roseStrong : colors.line,
                      },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: colors.ink }]}>Quà thật</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setItemCategory('care_item')}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: itemCategory === 'care_item' ? colors.rose : colors.bg,
                        borderColor: itemCategory === 'care_item' ? colors.roseStrong : colors.line,
                      },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: colors.ink }]}>Vật phẩm chăm cây</Text>
                  </Pressable>
                </View>
                <TextInput
                  value={itemStock}
                  onChangeText={setItemStock}
                  keyboardType="numeric"
                  placeholder="Số lượng kho"
                  placeholderTextColor={colors.muted}
                  style={[
                    styles.input,
                    { borderColor: colors.line, backgroundColor: colors.bg, color: colors.ink },
                  ]}
                />
                <Button
                  label="Thêm vật phẩm"
                  onPress={handleCreateItem}
                  textStyle={{ color: '#FFFFFF' }}
                />
              </Card>

              {items.map((item) => (
                <Card key={item.code} style={styles.listRowCard}>
                  <View style={styles.itemRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <View style={styles.itemInfo}>
                      <Text style={[styles.itemName, { color: colors.ink }]}>
                        {item.name}
                      </Text>
                      <Text style={[styles.itemMeta, { color: colors.muted }]}>
                        {item.category === 'real_gift' ? 'Quà thật' : 'Vật phẩm'} · Kho: {item.stock}
                      </Text>
                    </View>
                    <View style={styles.stockActions}>
                      <Pressable
                        onPress={() => onAdjustItemStock(item.code, -1)}
                        style={[styles.qtyBtn, { backgroundColor: colors.bg, borderColor: colors.line }]}
                      >
                        <Text style={[styles.qtyText, { color: colors.ink }]}>-</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => onAdjustItemStock(item.code, 1)}
                        style={[styles.qtyBtn, { backgroundColor: colors.bg, borderColor: colors.line }]}
                      >
                        <Text style={[styles.qtyText, { color: colors.ink }]}>+</Text>
                      </Pressable>
                      <Switch
                        value={item.active}
                        onValueChange={() => onToggleItem(item.code)}
                        trackColor={{ false: colors.line, true: colors.roseStrong }}
                      />
                    </View>
                  </View>
                </Card>
              ))}
            </>
          )}
        </View>
      )}

      {/* TAB 3: ACTIVE QUYỀN ADMIN */}
      {subTab === 'permissions' && (
        <View>
          <Card>
            <Text style={[styles.cardTitle, { color: colors.ink }]}>
              Kích hoạt quyền quản trị (RBAC)
            </Text>
            <Text style={[styles.mutedText, { color: colors.muted }]}>
              Bật hoặc tắt từng quyền cụ thể cho tài khoản Admin hiện tại.
            </Text>
            <Button
              label="Active tất cả quyền Admin"
              onPress={onActivateAllPermissions}
              textStyle={{ color: '#FFFFFF' }}
            />
          </Card>

          {PERMISSION_META.map((perm) => {
            const enabled = user.permissions[perm.key];
            return (
              <Card key={perm.key} style={styles.listRowCard}>
                <View style={styles.itemRow}>
                  <View style={styles.itemInfo}>
                    <Text style={[styles.itemName, { color: colors.ink }]}>
                      {perm.title}
                    </Text>
                    <Text style={[styles.itemMeta, { color: colors.muted }]}>
                      {perm.desc}
                    </Text>
                  </View>
                  <Switch
                    value={enabled}
                    onValueChange={() => onTogglePermission(perm.key)}
                    trackColor={{ false: colors.line, true: colors.roseStrong }}
                  />
                </View>
              </Card>
            );
          })}

          <Button
            label="Đăng xuất / Đổi tài khoản"
            variant="secondary"
            onPress={onLogout}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 12,
  },
  heading: {
    fontSize: 21,
    fontWeight: '700',
  },
  subText: {
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 2,
  },
  tabRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: radii.md,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  mutedText: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginTop: 6,
  },
  miniLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 5,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: 1.3,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  colorRow: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 4,
  },
  colorDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  listRowCard: {
    paddingVertical: 11,
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  itemEmoji: {
    fontSize: 26,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  itemMeta: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 17,
  },
  stockActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1.3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
