import { PlantStage } from '../types/game';

export type FlowerRarity = 'common' | 'rare' | 'epic';
export type FlowerShape =
  | 'daisy'
  | 'sunflower'
  | 'tulip'
  | 'lotus'
  | 'lavender'
  | 'hydrangea'
  | 'rose'
  | 'orchid';

export interface DigitalGiftItem {
  code: string;
  emoji: string;
  name: string;
  rarity: FlowerRarity;
  shape: FlowerShape;
  petalColor: string;
  petalAccent: string;
  centerColor: string;
  description: string;
}

export const RARITY_LABELS: Record<FlowerRarity, string> = {
  common: 'Phổ biến',
  rare: 'Hiếm',
  epic: 'Đặc biệt',
};

export const DIGITAL_COLLECTION: DigitalGiftItem[] = [
  // Phổ biến (8)
  {
    code: 'daisy',
    emoji: '🌼',
    name: 'Cúc họa mi',
    rarity: 'common',
    shape: 'daisy',
    petalColor: '#FFFFFF',
    petalAccent: '#EAE6DC',
    centerColor: '#F5C542',
    description: 'Cánh trắng nhỏ xinh báo hiệu những ngày gió se lạnh đầu mùa.',
  },
  {
    code: 'sunflower',
    emoji: '🌻',
    name: 'Hướng dương mini',
    rarity: 'common',
    shape: 'sunflower',
    petalColor: '#FFD147',
    petalAccent: '#F2A922',
    centerColor: '#6B4423',
    description: 'Luôn xoay mặt về phía ô cửa đón những tia nắng sớm mai.',
  },
  {
    code: 'dandelion',
    emoji: '🌾',
    name: 'Bồ công anh',
    rarity: 'common',
    shape: 'sunflower',
    petalColor: '#FFE066',
    petalAccent: '#F5C23B',
    centerColor: '#E5A124',
    description: 'Nhẹ bẫng trong gió, mang theo những điều ước nhỏ bé.',
  },
  {
    code: 'marigold',
    emoji: '🏵️',
    name: 'Cúc vạn thọ',
    rarity: 'common',
    shape: 'sunflower',
    petalColor: '#FF9E3D',
    petalAccent: '#E0721E',
    centerColor: '#B84D12',
    description: 'Sắc cam ấm áp và rực rỡ, tràn đầy sức sống quanh năm.',
  },
  {
    code: 'cosmos',
    emoji: '🌸',
    name: 'Hoa sao nhái',
    rarity: 'common',
    shape: 'daisy',
    petalColor: '#FFB7C5',
    petalAccent: '#F28DA3',
    centerColor: '#FFD24C',
    description: 'Cánh mỏng manh khẽ đung đưa mỗi khi có làn gió lướt qua.',
  },
  {
    code: 'portulaca',
    emoji: '🌺',
    name: 'Hoa mười giờ',
    rarity: 'common',
    shape: 'rose',
    petalColor: '#FF7E6B',
    petalAccent: '#E55A47',
    centerColor: '#FFE066',
    description: 'Nở rộ đúng lúc nắng lên cao, rực rỡ một góc ban công.',
  },
  {
    code: 'forget_me_not',
    emoji: '💠',
    name: 'Hoa lưu ly',
    rarity: 'common',
    shape: 'daisy',
    petalColor: '#9AD4F8',
    petalAccent: '#6AB8EA',
    centerColor: '#FFE066',
    description: 'Sắc xanh da trời dịu nhẹ, biểu tượng của những kỷ niệm đẹp.',
  },
  {
    code: 'canola',
    emoji: '🌼',
    name: 'Hoa cải vàng',
    rarity: 'common',
    shape: 'daisy',
    petalColor: '#F7E363',
    petalAccent: '#E2C83B',
    centerColor: '#C99E1C',
    description: 'Mộc mạc và tươi sáng như một buổi sáng yên bình vùng quê.',
  },

  // Hiếm (6)
  {
    code: 'lotus',
    emoji: '🪷',
    name: 'Sen mini',
    rarity: 'rare',
    shape: 'lotus',
    petalColor: '#F7A8BE',
    petalAccent: '#E07A98',
    centerColor: '#F5CC4C',
    description: 'Thanh tao và tĩnh lặng, bung cánh dịu dàng giữa nắng sớm.',
  },
  {
    code: 'tulip',
    emoji: '🌷',
    name: 'Tulip vàng',
    rarity: 'rare',
    shape: 'tulip',
    petalColor: '#FFE066',
    petalAccent: '#F2B830',
    centerColor: '#D99116',
    description: 'Dáng cúp tròn trịa, mang hơi thở mùa xuân ấm áp.',
  },
  {
    code: 'lavender',
    emoji: '🪻',
    name: 'Oải hương',
    rarity: 'rare',
    shape: 'lavender',
    petalColor: '#B39DDB',
    petalAccent: '#8E73C7',
    centerColor: '#674EA7',
    description: 'Hương thơm dịu nhẹ giúp không gian bên cửa sổ thêm thư thái.',
  },
  {
    code: 'hydrangea',
    emoji: '💐',
    name: 'Cẩm tú cầu',
    rarity: 'rare',
    shape: 'hydrangea',
    petalColor: '#99CCF5',
    petalAccent: '#70B0E8',
    centerColor: '#E3F3FF',
    description: 'Chùm hoa tròn đầy sắc lam mát mắt như mây trời Đà Lạt.',
  },
  {
    code: 'sakura',
    emoji: '🌸',
    name: 'Hoa anh đào',
    rarity: 'rare',
    shape: 'daisy',
    petalColor: '#FFD6E0',
    petalAccent: '#F7A8BC',
    centerColor: '#E86F8A',
    description: 'Năm cánh hồng nhạt tinh tế, mong manh và đầy chất thơ.',
  },
  {
    code: 'camellia',
    emoji: '🤍',
    name: 'Hoa trà trắng',
    rarity: 'rare',
    shape: 'rose',
    petalColor: '#FAF8F2',
    petalAccent: '#E4DEC9',
    centerColor: '#F0C75E',
    description: 'Những lớp cánh trắng ngà xếp tròn đều, thanh lịch và bền bỉ.',
  },

  // Đặc biệt (4)
  {
    code: 'blue_rose',
    emoji: '🌹',
    name: 'Hoa hồng xanh',
    rarity: 'epic',
    shape: 'rose',
    petalColor: '#68BBE3',
    petalAccent: '#3B95C4',
    centerColor: '#1E6B94',
    description: 'Loài hoa huyền thoại tượng trưng cho điều kỳ diệu hiếm gặp.',
  },
  {
    code: 'orchid',
    emoji: '🌺',
    name: 'Phong lan tím',
    rarity: 'epic',
    shape: 'orchid',
    petalColor: '#C58CE8',
    petalAccent: '#9A5BC4',
    centerColor: '#F7C948',
    description: 'Kiêu sa và tinh xảo với cánh hoa đối xứng tuyệt đẹp.',
  },
  {
    code: 'peony',
    emoji: '🌺',
    name: 'Hoa mẫu đơn',
    rarity: 'epic',
    shape: 'rose',
    petalColor: '#E85D75',
    petalAccent: '#C43B54',
    centerColor: '#FFD166',
    description: 'Lớp cánh dày rực rỡ, được mệnh danh là nữ hoàng các loài hoa.',
  },
  {
    code: 'moonflower',
    emoji: '🌙',
    name: 'Hoa quỳnh đêm',
    rarity: 'epic',
    shape: 'lotus',
    petalColor: '#F5FAFF',
    petalAccent: '#CFE4F7',
    centerColor: '#F5D061',
    description: 'Chỉ hé nở dưới ánh trăng dịu nhẹ, tỏa hương thanh khiết.',
  },
];

export const JOURNAL_OK_MESSAGES = [
  'Hôm nay mình nghe tiếng mưa trên mái.',
  'Có chú bướm đậu lên lá mình, mình đứng yên thật lâu.',
  'Nắng chiều ấm, mình duỗi thêm một chiếc lá.',
  'Mình thấy rễ đang đi xa hơn một chút.',
  'Bạn tưới đúng lúc mình khát.',
];

export const JOURNAL_MISS_MESSAGES = [
  'Hôm nay vắng bạn, mình ngủ nhiều hơn.',
  'Mình vẫn ở đây, bạn cứ từ từ.',
  'Trời mát, mình lớn chậm lại một chút.',
];

export const GIFT_ODDS = [
  { label: 'Quà số (hoa sưu tầm)', rate: '60%' },
  { label: 'Gói hạt giống rau thơm', rate: '30%' },
  { label: 'Chậu cây mini', rate: '9%' },
  { label: 'Bó hoa hoặc voucher cà phê', rate: '1%' },
] as const;

export const STAGE_LABELS: Record<PlantStage, string> = {
  0: 'hạt',
  1: 'nảy mầm',
  2: 'lá non',
  3: 'nụ',
  4: 'nở hoa',
};

export type CareSlot = 'noon' | 'afternoon' | 'evening';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type WindStrength = 'calm' | 'breezy' | 'strong' | 'gale';
export type WallPattern = 'brick' | 'plaster' | 'wood' | 'tile';
export type WallColor =
  | 'terracotta'
  | 'cream'
  | 'sage'
  | 'slate_blue'
  | 'warm_oak'
  | 'stone';
export type WindowFrameStyle = 'cream' | 'walnut' | 'forest' | 'sky' | 'charcoal';
export type PotStyle =
  | 'terracotta'
  | 'jade'
  | 'ceramic_white'
  | 'cobalt'
  | 'butter'
  | 'rattan';
export type DecorItemCode =
  | 'tea_cup'
  | 'mini_lamp'
  | 'sleeping_cat'
  | 'stacked_books'
  | 'succulent_mini'
  | 'candle_jar'
  | 'fairy_lights'
  | 'wind_chime'
  | 'vintage_radio'
  | 'photo_frame'
  | 'hanging_ivy'
  | 'snow_globe';

export interface WallPatternInfo {
  key: WallPattern;
  label: string;
  desc: string;
}

export const WALL_PATTERNS: WallPatternInfo[] = [
  { key: 'brick', label: 'Gạch cổ điển', desc: 'Ấm áp, mộc mạc' },
  { key: 'plaster', label: 'Tường sơn mịn', desc: 'Tối giản, hiện đại' },
  { key: 'wood', label: 'Gỗ ốp dọc', desc: 'Mộc mạc kiểu cabin' },
  { key: 'tile', label: 'Gạch thẻ sứ', desc: 'Sáng sủa, tinh tế' },
];

export interface WallColorInfo {
  key: WallColor;
  label: string;
  base: string;
  accent: string;
  mortar: string;
  swatch: string;
  bricks: string[];
}

export const WALL_COLORS: WallColorInfo[] = [
  {
    key: 'terracotta',
    label: 'Gạch nung',
    base: '#C88D74',
    accent: '#B3765C',
    mortar: '#E4D8CC',
    swatch: '#C8856A',
    bricks: ['#CE927A', '#C48169', '#BC7B63', '#D49E86', '#B7755E', '#CA8B73'],
  },
  {
    key: 'cream',
    label: 'Kem ấm',
    base: '#EFE7D8',
    accent: '#E2D6C2',
    mortar: '#F8F4EC',
    swatch: '#EFE7D8',
    bricks: ['#F2ECE0', '#EAE1D0', '#E4D9C6', '#F4EFE4', '#E7DEC9', '#EDE5D5'],
  },
  {
    key: 'sage',
    label: 'Xanh lá xô',
    base: '#C6D9CC',
    accent: '#AEC8B6',
    mortar: '#E7F0EA',
    swatch: '#B5CEBD',
    bricks: ['#CBE0D1', '#BFD5C6', '#B3CBB9', '#D3E5D8', '#B8D0C0', '#C3D8C9'],
  },
  {
    key: 'slate_blue',
    label: 'Xanh khói',
    base: '#BCCBD8',
    accent: '#A3B6C6',
    mortar: '#E5ECF2',
    swatch: '#A9BCCC',
    bricks: ['#C5D3DF', '#B7C7D5', '#AABBCA', '#CEDAE4', '#B2C3D2', '#BFCEDB'],
  },
  {
    key: 'warm_oak',
    label: 'Gỗ sồi ấm',
    base: '#D5B895',
    accent: '#C09E77',
    mortar: '#EADBC8',
    swatch: '#CBA882',
    bricks: ['#DBC1A0', '#CFAF8B', '#C4A27C', '#E0C8AA', '#CAAB87', '#D6B896'],
  },
  {
    key: 'stone',
    label: 'Xám đá',
    base: '#CFD5D7',
    accent: '#B8C0C3',
    mortar: '#ECEFEF',
    swatch: '#BFC6C9',
    bricks: ['#D7DCDF', '#C9D0D3', '#BEC6C9', '#DEE2E4', '#C4CCCF', '#CFD5D8'],
  },
];

export interface WindowFrameStyleInfo {
  key: WindowFrameStyle;
  label: string;
  frameLight: string;
  frameMid: string;
  frameDark: string;
  sillTop: string;
  sillFront: string;
  awningLight: string;
  awningDark: string;
  swatch: string;
}

export const WINDOW_FRAME_STYLES: WindowFrameStyleInfo[] = [
  {
    key: 'cream',
    label: 'Trắng kem',
    frameLight: '#FDFBF7',
    frameMid: '#EAE4D9',
    frameDark: '#D4CCC0',
    sillTop: '#FFFFFF',
    sillFront: '#E7E0D5',
    awningLight: '#F3EFE6',
    awningDark: '#E3DDD0',
    swatch: '#F3EFE6',
  },
  {
    key: 'walnut',
    label: 'Gỗ óc chó',
    frameLight: '#9C7355',
    frameMid: '#7D583E',
    frameDark: '#5E3F2B',
    sillTop: '#B58969',
    sillFront: '#7A543A',
    awningLight: '#EADCCB',
    awningDark: '#D5C2AA',
    swatch: '#7D583E',
  },
  {
    key: 'forest',
    label: 'Xanh rêu',
    frameLight: '#5C826E',
    frameMid: '#446855',
    frameDark: '#304E3E',
    sillTop: '#759B87',
    sillFront: '#466A57',
    awningLight: '#E5EFE8',
    awningDark: '#CEE0D4',
    swatch: '#446855',
  },
  {
    key: 'sky',
    label: 'Xanh pastel',
    frameLight: '#98B9CE',
    frameMid: '#799EB5',
    frameDark: '#5C8199',
    sillTop: '#B4CFE0',
    sillFront: '#7B9FB6',
    awningLight: '#EAF3F8',
    awningDark: '#D3E4EE',
    swatch: '#799EB5',
  },
  {
    key: 'charcoal',
    label: 'Than chì',
    frameLight: '#596369',
    frameMid: '#3E474D',
    frameDark: '#2A3136',
    sillTop: '#737D83',
    sillFront: '#434C52',
    awningLight: '#E5E8EA',
    awningDark: '#CFD5D8',
    swatch: '#3E474D',
  },
];

export interface PotStyleInfo {
  key: PotStyle;
  label: string;
  bodyLight: string;
  bodyMid: string;
  bodyDark: string;
  rimLight: string;
  rimDark: string;
  stroke: string;
}

export const POT_STYLES: PotStyleInfo[] = [
  {
    key: 'terracotta',
    label: 'Đất nung',
    bodyLight: '#E6AE86',
    bodyMid: '#D99B72',
    bodyDark: '#C4835A',
    rimLight: '#DB9B70',
    rimDark: '#B5744C',
    stroke: '#9C6342',
  },
  {
    key: 'jade',
    label: 'Gốm xanh ngọc',
    bodyLight: '#B2DFCB',
    bodyMid: '#92CBB3',
    bodyDark: '#74B299',
    rimLight: '#A2D5BE',
    rimDark: '#69A48C',
    stroke: '#4B7D6A',
  },
  {
    key: 'ceramic_white',
    label: 'Gốm trắng',
    bodyLight: '#FFFFFF',
    bodyMid: '#F5F2EB',
    bodyDark: '#E3DDD2',
    rimLight: '#FCFBF8',
    rimDark: '#DDD6C9',
    stroke: '#B5ADA0',
  },
  {
    key: 'cobalt',
    label: 'Gốm xanh lam',
    bodyLight: '#9AC0DF',
    bodyMid: '#76A2C9',
    bodyDark: '#5785B0',
    rimLight: '#8CB4D6',
    rimDark: '#4D79A3',
    stroke: '#3A5F85',
  },
  {
    key: 'butter',
    label: 'Gốm vàng bơ',
    bodyLight: '#F9E6A2',
    bodyMid: '#F1D47C',
    bodyDark: '#DEC062',
    rimLight: '#F6DF91',
    rimDark: '#D4B352',
    stroke: '#A88934',
  },
  {
    key: 'rattan',
    label: 'Chậu mây đan',
    bodyLight: '#E8CFA7',
    bodyMid: '#D5B483',
    bodyDark: '#BC9662',
    rimLight: '#DFC295',
    rimDark: '#AD8652',
    stroke: '#87653A',
  },
];

export interface DecorItemInfo {
  code: DecorItemCode;
  name: string;
  slot: 'left' | 'right' | 'top';
  unlockStreakDays: number; // 0 = miễn phí từ đầu
}

export const DECOR_ITEMS: DecorItemInfo[] = [
  // Miễn phí từ đầu (8 món)
  { code: 'tea_cup', name: 'Cốc trà nóng', slot: 'left', unlockStreakDays: 0 },
  { code: 'sleeping_cat', name: 'Mèo ngủ', slot: 'left', unlockStreakDays: 0 },
  { code: 'stacked_books', name: 'Chồng sách nhỏ', slot: 'left', unlockStreakDays: 0 },
  { code: 'succulent_mini', name: 'Sen đá tí hon', slot: 'left', unlockStreakDays: 0 },
  { code: 'mini_lamp', name: 'Đèn bàn mini', slot: 'right', unlockStreakDays: 0 },
  { code: 'candle_jar', name: 'Nến thơm', slot: 'right', unlockStreakDays: 0 },
  { code: 'fairy_lights', name: 'Đèn đom đóm', slot: 'top', unlockStreakDays: 0 },
  // Mở khóa theo chuỗi ngày chăm (5 món)
  { code: 'wind_chime', name: 'Chuông gió', slot: 'top', unlockStreakDays: 3 },
  { code: 'photo_frame', name: 'Khung ảnh mini', slot: 'right', unlockStreakDays: 3 },
  { code: 'vintage_radio', name: 'Radio cổ điển', slot: 'left', unlockStreakDays: 5 },
  { code: 'hanging_ivy', name: 'Dây thường xuân', slot: 'top', unlockStreakDays: 7 },
  { code: 'snow_globe', name: 'Quả cầu tuyết', slot: 'right', unlockStreakDays: 10 },
];

export function getNextSlotCountdown(now: Date = new Date()): {
  nextLabel: string;
  formatted: string;
} {
  const totalMin = now.getHours() * 60 + now.getMinutes();
  const targets = [
    { min: 6 * 60, label: 'Trưa' },
    { min: 14 * 60, label: 'Chiều' },
    { min: 18 * 60 + 30, label: 'Tối' },
  ];

  let next = targets.find((t) => t.min > totalMin);
  let diffMin = 0;
  if (next) {
    diffMin = next.min - totalMin;
  } else {
    next = targets[0];
    diffMin = 24 * 60 - totalMin + next.min;
  }

  const h = Math.floor(diffMin / 60);
  const m = diffMin % 60;
  const formatted = h > 0 ? `${h}g ${m}p` : `${m} phút`;
  return { nextLabel: next.label, formatted };
}

export function getNextDecorProgress(streakDays: number): {
  nextItem: DecorItemInfo | null;
  percent: number;
  remainingDays: number;
} {
  const locked = DECOR_ITEMS.filter((item) => item.unlockStreakDays > streakDays).sort(
    (a, b) => a.unlockStreakDays - b.unlockStreakDays
  );
  if (locked.length === 0) {
    return { nextItem: null, percent: 100, remainingDays: 0 };
  }
  const nextItem = locked[0];
  const percent = Math.min(
    100,
    Math.round((streakDays / nextItem.unlockStreakDays) * 100)
  );
  return {
    nextItem,
    percent,
    remainingDays: Math.max(0, nextItem.unlockStreakDays - streakDays),
  };
}

export interface SeasonInfo {
  key: Season;
  label: string;
  farHill: string;
  midHill: string;
  nearHill: string;
  particleColor: string;
  particleAccent: string;
  featuredCodes: string[];
}

export const SEASONS: SeasonInfo[] = [
  {
    key: 'spring',
    label: 'Xuân',
    farHill: '#9ED2B8',
    midHill: '#AFE0B5',
    nearHill: '#BCE8BE',
    particleColor: '#FFC4D6',
    particleAccent: '#FFE0EB',
    featuredCodes: ['sakura', 'tulip', 'daisy', 'lotus'],
  },
  {
    key: 'summer',
    label: 'Hạ',
    farHill: '#88C4AA',
    midHill: '#9AD4A3',
    nearHill: '#AADFA8',
    particleColor: '#7CC15F',
    particleAccent: '#96D977',
    featuredCodes: ['sunflower', 'portulaca', 'hydrangea', 'marigold'],
  },
  {
    key: 'autumn',
    label: 'Thu',
    farHill: '#B7B28E',
    midHill: '#C7BA86',
    nearHill: '#D4BE7E',
    particleColor: '#E88D48',
    particleAccent: '#F2B84B',
    featuredCodes: ['lavender', 'cosmos', 'forget_me_not', 'canola'],
  },
  {
    key: 'winter',
    label: 'Đông',
    farHill: '#8DA9B5',
    midHill: '#9EB7C0',
    nearHill: '#B5CAD1',
    particleColor: '#FFFFFF',
    particleAccent: '#E3F2FF',
    featuredCodes: ['camellia', 'moonflower', 'blue_rose', 'peony'],
  },
];

export function getCurrentSeason(date: Date = new Date()): Season {
  const month = date.getMonth() + 1; // 1-12
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  if (month >= 8 && month <= 10) return 'autumn';
  return 'winter';
}

export const WIND_LABELS: Record<WindStrength, string> = {
  calm: 'Gió êm',
  breezy: 'Gió nhẹ',
  strong: 'Gió mạnh',
  gale: 'Gió giật mạnh',
};

const WIND_RANK: Record<WindStrength, number> = {
  calm: 0,
  breezy: 1,
  strong: 2,
  gale: 3,
};

export function getWindStrengthFromWeather(
  weather:
    | 'sunny'
    | 'mild_sun'
    | 'cloudy'
    | 'pre_rain'
    | 'mist'
    | 'drizzle'
    | 'rain'
    | 'storm'
): WindStrength {
  if (weather === 'storm') return 'gale';
  if (weather === 'rain' || weather === 'pre_rain') return 'strong';
  if (weather === 'cloudy' || weather === 'drizzle' || weather === 'mild_sun') {
    return 'breezy';
  }
  return 'calm';
}

export function getRealtimeWindStrength(
  windSpeedKmh: number | null,
  windGustKmh: number | null,
  weather:
    | 'sunny'
    | 'mild_sun'
    | 'cloudy'
    | 'pre_rain'
    | 'mist'
    | 'drizzle'
    | 'rain'
    | 'storm'
): WindStrength {
  const weatherBase = getWindStrengthFromWeather(weather);
  if (windSpeedKmh === null) return weatherBase;

  const effectiveKmh = Math.max(windSpeedKmh, (windGustKmh ?? 0) * 0.75);
  let fromSpeed: WindStrength = 'calm';
  if (effectiveKmh >= 35) fromSpeed = 'gale';
  else if (effectiveKmh >= 20) fromSpeed = 'strong';
  else if (effectiveKmh >= 10) fromSpeed = 'breezy';

  // Nếu đang mưa/giông thì giữ mức gió tối thiểu của thời tiết, còn trời thường thì lấy đúng theo tốc độ gió thực tế
  if (weather === 'rain' || weather === 'storm' || weather === 'pre_rain') {
    return WIND_RANK[fromSpeed] >= WIND_RANK[weatherBase] ? fromSpeed : weatherBase;
  }
  return fromSpeed;
}

export interface CareSlotInfo {
  key: CareSlot;
  label: string;
  timeRange: string;
  skyTop: string;
  skyBottom: string;
  hill: string;
}

export const CARE_SLOTS: CareSlotInfo[] = [
  {
    key: 'noon',
    label: 'Trưa',
    timeRange: '06:00 – 14:00',
    skyTop: '#BDE3FA',
    skyBottom: '#F7FCFF',
    hill: '#BCE4C2',
  },
  {
    key: 'afternoon',
    label: 'Chiều',
    timeRange: '14:00 – 18:30',
    skyTop: '#F7BE8B',
    skyBottom: '#FFF2DC',
    hill: '#A8CF9A',
  },
  {
    key: 'evening',
    label: 'Tối',
    timeRange: '18:30 – 24:00',
    skyTop: '#1A2E4C',
    skyBottom: '#3D5D87',
    hill: '#2B5242',
  },
];

export function getCurrentCareSlot(date: Date = new Date()): CareSlot {
  const hour = date.getHours() + date.getMinutes() / 60;
  if (hour < 14) return 'noon';
  if (hour < 18.5) return 'afternoon';
  return 'evening';
}

export const GROWTH_DURATION_MS = 8 * 60 * 60 * 1000; // 8 giờ thời gian thực (vd: gieo 9-10h sáng -> 17-18h chiều nở)

export function getStageFromGrowthPercent(percent: number): PlantStage {
  if (percent >= 100) return 4;
  if (percent >= 75) return 3;
  if (percent >= 45) return 2;
  if (percent >= 20) return 1;
  return 0;
}

export function getStageFromSlotCount(completedSlots: number): PlantStage {
  if (completedSlots >= 3) return 4;
  if (completedSlots === 2) return 3;
  if (completedSlots === 1) return 1;
  return 0;
}

export function isPlantReady(pts: number, day: number): boolean {
  return pts >= 30 && day >= 21;
}

export function getPlantStage(pts: number, day: number): PlantStage {
  if (isPlantReady(pts, day)) return 4;
  if (pts < 2) return 0;
  if (pts < 8) return 1;
  if (pts < 16) return 2;
  return 3;
}

export function formatPoints(value: number): string {
  return String(value).replace('.', ',');
}

export function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}
