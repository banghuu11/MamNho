export type CareType = 'water' | 'fertilizer';
export type ActionFx = CareType | 'plant';

export type PlantStage = 0 | 1 | 2 | 3 | 4; // 0: hạt, 1: mầm, 2: lá non, 3: nụ, 4: nở hoa

export interface PlantState {
  id: string;
  day: number;
  pts: number;
  usedToday: number;
  countedToday: boolean;
  careDays: number;
  status: 'active' | 'harvested';
}

export interface CareLog {
  id: string;
  day: number;
  cared: boolean;
  message: string;
  createdAt: string;
}

export interface GiftResult {
  isReal: boolean;
  code: string;
  name: string;
  emoji: string;
  note?: string;
  claimId?: string;
}

export interface GiftClaim {
  id: string;
  giftName: string;
  giftEmoji: string;
  status: 'pending_info' | 'pending_review' | 'shipping' | 'delivered' | 'cancelled';
  createdAt: string;
}
