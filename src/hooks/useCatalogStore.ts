import { useCallback, useMemo, useState } from 'react';
import {
  DIGITAL_COLLECTION,
  DigitalGiftItem,
  FlowerRarity,
  FlowerShape,
} from '../constants/game';

export interface ManagedFlower extends DigitalGiftItem {
  active: boolean;
}

export interface ManagedItem {
  code: string;
  name: string;
  emoji: string;
  category: 'real_gift' | 'care_item';
  stock: number;
  active: boolean;
}

const INITIAL_ITEMS: ManagedItem[] = [
  {
    code: 'herb_seeds',
    name: 'Gói hạt giống rau thơm',
    emoji: '🌿',
    category: 'real_gift',
    stock: 30,
    active: true,
  },
  {
    code: 'mini_pot',
    name: 'Chậu cây mini',
    emoji: '🪴',
    category: 'real_gift',
    stock: 15,
    active: true,
  },
  {
    code: 'flower_voucher',
    name: 'Bó hoa hoặc voucher cà phê',
    emoji: '💐',
    category: 'real_gift',
    stock: 5,
    active: true,
  },
  {
    code: 'organic_fertilizer',
    name: 'Phân bón hữu cơ cao cấp',
    emoji: '🌱',
    category: 'care_item',
    stock: 99,
    active: true,
  },
  {
    code: 'spring_water',
    name: 'Nước suối khoáng mát',
    emoji: '💧',
    category: 'care_item',
    stock: 99,
    active: true,
  },
];

export function useCatalogStore() {
  const [flowers, setFlowers] = useState<ManagedFlower[]>(() =>
    DIGITAL_COLLECTION.map((f) => ({ ...f, active: true }))
  );
  const [items, setItems] = useState<ManagedItem[]>(INITIAL_ITEMS);

  const activeFlowers = useMemo(
    () => flowers.filter((f) => f.active),
    [flowers]
  );

  const toggleFlowerActive = useCallback((code: string) => {
    setFlowers((prev) => {
      const activeCount = prev.filter((f) => f.active).length;
      return prev.map((f) => {
        if (f.code !== code) return f;
        // Giữ ít nhất 1 loài hoa active để game luôn trồng được
        if (f.active && activeCount <= 1) return f;
        return { ...f, active: !f.active };
      });
    });
  }, []);

  const addFlower = useCallback(
    (input: {
      name: string;
      rarity: FlowerRarity;
      shape: FlowerShape;
      petalColor: string;
      description: string;
    }) => {
      const trimmed = input.name.trim();
      if (!trimmed) return false;
      const code = `custom_${Date.now()}`;
      const created: ManagedFlower = {
        code,
        emoji: '🌼',
        name: trimmed,
        rarity: input.rarity,
        shape: input.shape,
        petalColor: input.petalColor,
        petalAccent: input.petalColor,
        centerColor: '#F5C542',
        description:
          input.description.trim() ||
          'Loài hoa mới được quản trị viên thêm vào khu vườn Mầm Nhỏ.',
        active: true,
      };
      setFlowers((prev) => [created, ...prev]);
      return true;
    },
    []
  );

  const toggleItemActive = useCallback((code: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.code === code ? { ...item, active: !item.active } : item
      )
    );
  }, []);

  const adjustItemStock = useCallback((code: string, delta: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.code === code
          ? { ...item, stock: Math.max(0, item.stock + delta) }
          : item
      )
    );
  }, []);

  const addItem = useCallback(
    (input: {
      name: string;
      category: 'real_gift' | 'care_item';
      stock: number;
    }) => {
      const trimmed = input.name.trim();
      if (!trimmed) return false;
      const created: ManagedItem = {
        code: `item_${Date.now()}`,
        name: trimmed,
        emoji: input.category === 'real_gift' ? '🎁' : '✨',
        category: input.category,
        stock: Math.max(0, input.stock),
        active: true,
      };
      setItems((prev) => [created, ...prev]);
      return true;
    },
    []
  );

  return {
    flowers,
    activeFlowers,
    items,
    toggleFlowerActive,
    addFlower,
    toggleItemActive,
    adjustItemStock,
    addItem,
  };
}
